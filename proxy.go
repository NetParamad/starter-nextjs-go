package proxy

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"

	"example.com/starter-nextjs-go/internal/gotelemetry"
	"nextjs.org/go/proxy"
)

var Config = proxy.Config{
	Matcher: []proxy.Matcher{
		{Source: "/:path*"},
	},
}

func Proxy(w http.ResponseWriter, r *http.Request) {
	gotelemetry.RecordProxyRequest()

	requestID := r.Header.Get("x-request-id")
	if requestID == "" {
		requestID = newRequestID()
	}

	w.Header().Set("x-request-id", requestID)
	w.Header().Set("x-content-type-options", "nosniff")
	w.Header().Set("x-frame-options", "DENY")
	w.Header().Set("referrer-policy", "strict-origin-when-cross-origin")
	w.Header().Set("permissions-policy", "camera=(), microphone=(), geolocation=()")

	headers := r.Header.Clone()
	headers.Set("Host", r.Host)
	headers.Set("x-request-id", requestID)
	proxy.Next(w, proxy.WithRequestHeaders(headers))
}

func newRequestID() string {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		return "req-fallback"
	}
	return hex.EncodeToString(buf)
}
