"""
The ONE shared FastAPI application (integration rule #9).
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.requests import Request

from app.api.v1 import centres, services, reports, eta, trend, compare, queue_state

app = FastAPI(title="Q-Sense API")

app.include_router(centres.router)
app.include_router(services.router)
app.include_router(reports.router, prefix="/api/v1", tags=["reports"])
app.include_router(eta.router, prefix="/api/v1", tags=["eta"])
app.include_router(trend.router)
app.include_router(compare.router)
app.include_router(queue_state.router)


@app.exception_handler(HTTPException)
async def flatten_error_envelope(request: Request, exc: HTTPException):
    detail = exc.detail
    if isinstance(detail, dict) and "error" in detail:
        body = detail
    else:
        body = {"error": {"code": "INTERNAL_ERROR", "message": str(detail)}}
    return JSONResponse(status_code=exc.status_code, content=body)