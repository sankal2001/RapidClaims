"""Domain schemas for the Client Onboarding & KYC Agent."""

from schemas.client_profile import (
    ClientProfile,
    Dependent,
    ExpectedAnswerType,
    FieldEvidence,
    FieldExtractionStatus,
    FinancialGoal,
    FollowUpQuestion,
    InvestmentHorizon,
    LiquidityNeeds,
    MissingInformation,
    MissingInformationSeverity,
    ProvenanceSource,
    QuestionPriority,
    RiskTolerance,
)

__all__ = [
    "ClientProfile",
    "Dependent",
    "ExpectedAnswerType",
    "FieldEvidence",
    "FieldExtractionStatus",
    "FinancialGoal",
    "FollowUpQuestion",
    "InvestmentHorizon",
    "LiquidityNeeds",
    "MissingInformation",
    "MissingInformationSeverity",
    "ProvenanceSource",
    "QuestionPriority",
    "RiskTolerance",
]
