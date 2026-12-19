from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginData(BaseModel):
    user_id: str
    email: str


class LoginResponse(BaseModel):
    success: bool
    message: str
    data: LoginData


class LogoutResponse(BaseModel):
    success: bool
    message: str
