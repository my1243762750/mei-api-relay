import { useEffect, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { KeyRound, LogIn, Mail } from 'lucide-react'
import { api } from '@/lib/api'
import { useStatus } from '@/hooks/use-status'
import { useAuthRedirect } from '@/features/auth/hooks/use-auth-redirect'
import { useTurnstile } from '@/features/auth/hooks/use-turnstile'
import { LegalConsent } from '@/features/auth/components/legal-consent'
import { Turnstile } from '@/components/turnstile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function EmailLogin({ redirectTo }: { redirectTo?: string }) {
  const { status } = useStatus()
  const { handleLoginResult } = useAuthRedirect()
  const captcha = useTurnstile()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [token, setToken] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [widget, setWidget] = useState(0)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!seconds) return
    const id = window.setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => window.clearTimeout(id)
  }, [seconds])

  const needsConsent = status?.user_agreement_enabled || status?.privacy_policy_enabled
  const codeComplete = /^[0-9]{6}$/.test(code)
  const codeHint = codeComplete
    ? '点击「登录」继续。'
    : '请输入邮件中的 6 位验证码，10 分钟内有效。'
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const send = !token || (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'resend'
    if (send && (seconds > 0 || !captcha.validateTurnstile())) return
    setBusy(true)
    setMessage('')
    try {
      if (send) {
        const { data } = await api.post('/api/user/email-login/code', { email }, {
          params: { turnstile: captcha.turnstileToken }, skipAuthRefresh: true,
        })
        if (!data.success || !data.data?.flow_token) throw new Error(data.message || '验证码发送失败')
        setToken(data.data.flow_token)
        setCode('')
        setSeconds(60)
      } else {
        const { data } = await api.post('/api/user/email-login/verify', { flow_token: token, code, consent }, { skipAuthRefresh: true })
        if (!data.success) throw new Error(data.message || '验证失败')
        await handleLoginResult(data.data, redirectTo)
      }
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        const seconds = Number(err.response.headers['retry-after'])
        setMessage(Number.isFinite(seconds) && seconds > 0
          ? `请求过于频繁，请在 ${Math.ceil(seconds / 60)} 分钟后重试。`
          : '请求过于频繁，请稍后重试。')
      } else {
        setMessage(isAxiosError(err) ? err.response?.data?.message || '请求失败，请稍后再试' : err instanceof Error ? err.message : '请求失败')
      }
    } finally {
      if (send && captcha.isTurnstileEnabled) {
        captcha.setTurnstileToken('')
        setWidget(n => n + 1)
      }
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className='space-y-4'>
      <div className='grid gap-2'>
        <Label htmlFor='mei-email'><Mail size={16} /> 邮箱</Label>
        <Input id='mei-email' type='email' autoComplete='email' required maxLength={50} value={email} disabled={busy}
          placeholder='name@example.com' onChange={event => { setEmail(event.target.value); setToken(''); setCode(''); setMessage(''); setSeconds(0) }} />
      </div>
      {token && <div className='grid gap-2'>
        <Label htmlFor='mei-code'><KeyRound size={16} /> 验证码</Label>
        <Input id='mei-code' autoComplete='one-time-code' inputMode='numeric' pattern='[0-9]{6}' maxLength={6} required value={code} placeholder='6 位验证码' aria-describedby='mei-code-hint' onChange={event => { setCode(event.target.value); setMessage('') }} />
      </div>}
      {captcha.isTurnstileEnabled && (!token || !seconds) && <Turnstile key={widget} siteKey={captcha.turnstileSiteKey} onVerify={captcha.setTurnstileToken} onExpire={() => captcha.setTurnstileToken('')} />}
      <LegalConsent status={status} checked={consent} onCheckedChange={setConsent} />
      <p id='mei-code-hint' aria-live='polite' className='text-muted-foreground text-sm empty:hidden'>{message || (token && !busy && (!codeComplete || !needsConsent || consent) ? codeHint : '')}</p>
      <Button type='submit' className='w-full' disabled={busy || !email.trim() || Boolean(needsConsent && !consent) || (token ? !codeComplete : captcha.isTurnstileEnabled && !captcha.turnstileToken)}>
        {token ? <LogIn /> : <Mail />} {busy ? '处理中…' : token ? '登录' : '获取验证码'}
      </Button>
      {token && <Button type='submit' name='resend' formNoValidate variant='ghost' className='w-full' disabled={busy || seconds > 0 || (captcha.isTurnstileEnabled && !captcha.turnstileToken)}>{seconds ? seconds + ' 秒后可重发' : '重新发送验证码'}</Button>}
    </form>
  )
}
