package controller

import (
	"crypto/hmac"
	"crypto/rand"
	"errors"
	"fmt"
	"math/big"
	"net/http"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting/system_setting"
	"github.com/gin-gonic/gin"
)

const emailLoginPurpose = "mei_email_login"

type emailLoginState struct {
	Email       string
	Salt        string
	Digest      string
	AuthVersion int64
	Attempts    int
}

func (s emailLoginState) digest(code string) string {
	return common.GenerateHMACWithKey([]byte("mei-email-login:"+common.SessionSecret), s.Salt+":"+code)
}

func SendEmailLoginCode(c *gin.Context) {
	setAuthNoStore(c)
	var req struct{ Email string }
	if !common.EmailVerificationEnabled || c.ShouldBindJSON(&req) != nil {
		common.ApiErrorT(c, "Invalid parameters")
		return
	}
	email, err := service.ValidateAccountEmail(req.Email)
	if err != nil {
		writeSecurityOperationError(c, err)
		return
	}
	now := time.Now()
	err = model.ClaimExternalAuthAssertion("mei_email_cooldown", fmt.Sprintf("%s:%d", email, now.Unix()/60), now.Add(time.Minute))
	if errors.Is(err, model.ErrAuthFlowConsumed) {
		common.ApiErrorStatus(c, http.StatusTooManyRequests, errors.New("请稍后再获取验证码"))
		return
	}
	if err != nil {
		common.ApiErrorT(c, "Database error, please contact the administrator")
		return
	}
	user, err := model.GetUniqueUserByEmail(email)
	if err != nil && !errors.Is(err, model.ErrEmailNotFound) && !errors.Is(err, model.ErrEmailAmbiguous) {
		common.ApiErrorT(c, "Database error, please contact the administrator")
		return
	}
	state := emailLoginState{Email: email, Salt: common.GenerateVerificationCode(0)}
	userID := 0
	if user != nil {
		userID = user.Id
		state.AuthVersion = user.AuthVersion
	}
	number, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		common.ApiErrorT(c, "Failed to generate verification code")
		return
	}
	code := fmt.Sprintf("%06d", number.Int64())
	state.Digest = state.digest(code)
	payload, err := common.Marshal(state)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	token, _, err := model.CreateAuthFlow(model.AuthFlowCreate{Purpose: emailLoginPurpose, UserId: userID, Payload: string(payload), ExpiresAt: now.Add(10 * time.Minute)})
	if err != nil {
		common.ApiErrorT(c, "Database error, please contact the administrator")
		return
	}
	if err := common.SendEmail("MEI 中转登录验证码", email, fmt.Sprintf("<p>你的登录验证码为 <strong>%s</strong>，10 分钟内有效。</p><p>如非本人操作，请忽略这封邮件。</p>", code)); err != nil {
		_, _ = model.ConsumeAuthFlow(token, model.AuthFlowMatch{Purpose: emailLoginPurpose})
		common.ApiErrorT(c, "邮件发送失败，请稍后重试")
		return
	}
	common.ApiSuccess(c, gin.H{"flow_token": token})
}

func CompleteEmailLogin(c *gin.Context) {
	setAuthNoStore(c)
	var req struct {
		Token   string `json:"flow_token"`
		Code    string `json:"code"`
		Consent bool   `json:"consent"`
	}
	if !common.EmailVerificationEnabled || c.ShouldBindJSON(&req) != nil || len(req.Token) != 43 {
		common.ApiErrorT(c, "Invalid parameters")
		return
	}
	legal := system_setting.GetLegalSettings()
	if (legal.UserAgreement != "" || legal.PrivacyPolicy != "") && !req.Consent {
		common.ApiErrorT(c, "Please agree to the legal terms first")
		return
	}
	match := model.AuthFlowMatch{Purpose: emailLoginPurpose}
	invalid := func() { common.ApiErrorT(c, "验证码不正确或已失效，请检查最新邮件或重新获取") }
	flow, err := model.GetAuthFlow(req.Token, match)
	var state emailLoginState
	if err != nil || common.UnmarshalJsonStr(flow.Payload, &state) != nil || state.Attempts >= 5 {
		invalid()
		return
	}
	// Reserve each attempt before checking the code so parallel requests share the limit.
	state.Attempts++
	payload, err := common.Marshal(state)
	if err != nil {
		invalid()
		return
	}
	updated, err := model.UpdateAuthFlowPayload(req.Token, match, flow.Payload, string(payload))
	if err != nil || !updated || len(req.Code) != 6 || !hmac.Equal([]byte(state.Digest), []byte(state.digest(req.Code))) {
		invalid()
		return
	}
	if _, err = model.ConsumeAuthFlow(req.Token, match); err != nil {
		invalid()
		return
	}
	email, err := service.ValidateAccountEmail(state.Email)
	if err != nil {
		writeSecurityOperationError(c, err)
		return
	}
	user, err := model.GetUniqueUserByEmail(email)
	if errors.Is(err, model.ErrEmailNotFound) && flow.UserId == 0 && common.RegisterEnabled && common.PasswordRegisterEnabled {
		username := "mei_" + common.GenerateVerificationCode(16)
		taken, checkErr := model.CheckUserExistOrDeleted(username, email)
		if checkErr != nil || taken {
			common.ApiErrorT(c, "无法创建账户，请重新登录或联系管理员")
			return
		}
		user = &model.User{Username: username, DisplayName: username, Email: email, Role: common.RoleCommonUser}
		err = user.Insert(0)
	} else if err == nil && (user.Id != flow.UserId || user.AuthVersion != state.AuthVersion) {
		invalid()
		return
	}
	if err != nil || user == nil || user.Role != common.RoleCommonUser || user.Status != common.UserStatusEnabled {
		common.ApiErrorT(c, "此账户暂不能使用邮箱登录，请使用原登录方式或联系管理员")
		return
	}
	c.Set("login_method", "email_code")
	setupLogin(user, nil, c)
}
