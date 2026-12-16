package gotelemetry

import (
	"fmt"
	"net/http"
	"sync/atomic"
)

var proxyRequests atomic.Uint64

func RecordProxyRequest() {
	proxyRequests.Add(1)
}

func MetricsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	fmt.Fprintf(w, "# HELP nextjs_go_proxy_requests_total Total requests handled by the Go proxy.\n")
	fmt.Fprintf(w, "# TYPE nextjs_go_proxy_requests_total counter\n")
	fmt.Fprintf(w, "nextjs_go_proxy_requests_total %d\n", proxyRequests.Load())
}

func HealthHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	fmt.Fprintf(w, `{"status":"ok","service":"enterprise-starter","runtime":"go"}`)
}
