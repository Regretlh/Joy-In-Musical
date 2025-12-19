import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from routers import auth, travel, comments, external

app = FastAPI(title="FAST_MUSICAL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    return JSONResponse(status_code=400, content={"message": "Invalid input", "detail": str(exc)})

app.include_router(auth.router)
app.include_router(comments.router)
app.include_router(external.router)
app.include_router(travel.router)

@app.get("/")
def root():
    return {"message": "Welcome to FAST MUSICAL (Refactored)!"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)