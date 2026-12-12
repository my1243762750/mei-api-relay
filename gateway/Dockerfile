# syntax=docker/dockerfile:1
FROM alpine:3.22 AS source
RUN apk add --no-cache git
WORKDIR /src
ADD https://github.com/QuantumNous/new-api.git#04dfcbb7128982d78b63a2ecb15f6d20c7305f44 .
COPY routes.patch /tmp/routes.patch
RUN git apply --unidiff-zero /tmp/routes.patch
COPY mei_email_login.go controller/
COPY email-login.tsx web/src/features/auth/sign-in/components/

FROM oven/bun:1.4.4@sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d AS frontend
WORKDIR /build/web
COPY --from=source /src/web/package.json /src/web/bun.lock ./
RUN bun install --frozen-lockfile
COPY --from=source /src/web .
RUN VITE_REACT_APP_VERSION=v1.0.0-rc.52 bun run build

FROM golang:1.26.10-alpine@sha256:9ce231b28998b32e116927c61aa5c406183061d4f3f2d61b292c88e7f6bdf7ca AS gateway
ENV CGO_ENABLED=0 GOWORK=off
WORKDIR /build
COPY --from=source /src .
COPY --from=frontend /build/web/dist web/dist
RUN go build -ldflags="-s -w -X github.com/QuantumNous/new-api/common.Version=v1.0.0-rc.52" -o /out/new-api .

FROM calciumion/new-api:v1.0.0-rc.52
COPY --from=gateway /out/new-api /new-api
