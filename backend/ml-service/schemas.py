from pydantic import BaseModel, Field


class Candidate(BaseModel):
    fullName: str = ""
    skills: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    experience: str = ""
    previousCompanies: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    preferredRole: str = ""


class Founder(BaseModel):
    id: str
    name: str
    designation: str = ""
    education: list[str] = Field(default_factory=list)
    experience: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    bio: str = ""


class Startup(BaseModel):
    id: str
    companyName: str
    description: str = ""
    industry: str = ""
    website: str = ""
    location: str = ""
    techStack: list[str] = Field(default_factory=list)
    relevantRoles: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    founders: list[Founder] = Field(default_factory=list)


class MatchRequest(BaseModel):
    candidate: Candidate
    startups: list[Startup]