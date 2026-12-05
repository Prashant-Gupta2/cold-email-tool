from fastapi import FastAPI, HTTPException
from schemas import MatchRequest
from matcher import match_founders

app = FastAPI(
    title="StartupConnect ML Service",
    version="1.0.0"
)


@app.get("/health")
def health():
    return {
        "status": "success",
        "message": "ML service is running"
    }


@app.post("/match")
def match(request: MatchRequest):

    candidate = request.candidate
    startups = request.startups

    if len(startups) > 1000:
        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 startups per request"
        )

    recommendations = match_founders(
        candidate,
        startups
    )

    return {
        "success": True,
        "total": len(recommendations),
        "recommendations": recommendations
    }