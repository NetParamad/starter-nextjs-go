package gotelemetry

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestMetricsHandlerIncludesProxyCounter(t *testing.T) {
	RecordProxyRequest()
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest("GET", "/api/metrics", nil)

	MetricsHandler(recorder, request)

	body := recorder.Body.String()
	if !strings.Contains(body, "nextjs_go_proxy_requests_total") {
		t.Fatalf("expected metric name in body, got %q", body)
	}
	if !strings.Contains(body, "# TYPE nextjs_go_proxy_requests_total counter") {
		t.Fatalf("expected counter type in body, got %q", body)
	}
}

func TestHealthHandlerReportsOK(t *testing.T) {
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest("GET", "/api/health", nil)

	HealthHandler(recorder, request)

	if recorder.Code != 200 {
		t.Fatalf("expected 200, got %d", recorder.Code)
	}
	if !strings.Contains(recorder.Body.String(), `"status":"ok"`) {
		t.Fatalf("unexpected body %q", recorder.Body.String())
	}
}
