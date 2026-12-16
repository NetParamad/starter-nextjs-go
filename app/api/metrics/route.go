package route

import (
	"net/http"

	"example.com/starter-nextjs-go/internal/gotelemetry"
)

func GET(w http.ResponseWriter, r *http.Request) {
	gotelemetry.MetricsHandler(w, r)
}
