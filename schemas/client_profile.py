"""Client profile and related onboarding schemas.

These models are the canonical contract between ingestion, agent tools,
advisor review UI, and JSON export. All fields use explicit typing,
validation, and descriptions suitable for OpenAI structured outputs and
Streamlit forms.
"""

from __future__ import annotations

from datetime import datetime, timezone
from enum import StrEnum
from typing import Any, Self
from uuid import uuid4

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------


class RiskTolerance(StrEnum):
    """Client's stated or inferred appetite for investment volatility."""

    CONSERVATIVE = "conservative"
    MODERATE = "moderate"
    AGGRESSIVE = "aggressive"
    VERY_AGGRESSIVE = "very_aggressive"
    UNKNOWN = "unknown"


class LiquidityNeeds(StrEnum):
    """How quickly the client may need access to invested capital."""

    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    UNKNOWN = "unknown"


class InvestmentHorizon(StrEnum):
    """Expected time frame before the client needs to draw on investments."""

    SHORT_TERM = "short_term"  # < 3 years
    MEDIUM_TERM = "medium_term"  # 3–10 years
    LONG_TERM = "long_term"  # > 10 years
    UNKNOWN = "unknown"


class MissingInformationSeverity(StrEnum):
    """Impact of a missing or ambiguous profile field on onboarding readiness."""

    BLOCKING = "blocking"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class QuestionPriority(StrEnum):
    """Advisor-facing priority for a follow-up question."""

    MUST_ASK = "must_ask"
    SHOULD_ASK = "should_ask"
    NICE_TO_HAVE = "nice_to_have"


class FieldExtractionStatus(StrEnum):
    """Provenance status for an extracted profile value."""

    PRESENT = "present"
    INFERRED = "inferred"
    MISSING = "missing"
    CONFLICTING = "conflicting"


class ExpectedAnswerType(StrEnum):
    """Expected response format when the advisor asks a follow-up question."""

    TEXT = "text"
    DATE = "date"
    NUMBER = "number"
    YES_NO = "yes_no"
    DOCUMENT_UPLOAD = "document_upload"
    SELECTION = "selection"


# ---------------------------------------------------------------------------
# Shared base configuration
# ---------------------------------------------------------------------------


class StrictModel(BaseModel):
    """Base model with strict validation defaults for domain objects."""

    model_config = ConfigDict(
        str_strip_whitespace=True,
        validate_assignment=True,
        use_enum_values=False,
        extra="forbid",
        populate_by_name=True,
    )


class ExtensibleModel(BaseModel):
    """Base model that allows forward-compatible extension fields."""

    model_config = ConfigDict(
        str_strip_whitespace=True,
        validate_assignment=True,
        use_enum_values=False,
        extra="allow",
        populate_by_name=True,
    )


# ---------------------------------------------------------------------------
# Supporting value objects
# ---------------------------------------------------------------------------


class ProvenanceSource(StrEnum):
    """Origin of a profile field value."""

    DOCUMENT = "document"
    ADVISOR = "advisor"
    INFERRED = "inferred"
    UNKNOWN = "unknown"


class FieldEvidence(ExtensibleModel):
    """Tracks where a profile value came from and how confident we are."""

    status: FieldExtractionStatus = Field(
        default=FieldExtractionStatus.MISSING,
        description="Whether the value was found, inferred, missing, or conflicts with other sources.",
    )
    confidence: float = Field(
        default=0.0,
        ge=0.0,
        le=1.0,
        description="Model or rules-engine confidence in the extracted value (0.0–1.0).",
    )
    source: ProvenanceSource = Field(
        default=ProvenanceSource.UNKNOWN,
        description="Origin of the value: document text, advisor override, or inference.",
    )
    source_quote: str | None = Field(
        default=None,
        max_length=2000,
        description="Verbatim excerpt from the source document supporting this value.",
    )
    source_location: str | None = Field(
        default=None,
        max_length=256,
        description="Human-readable location hint, e.g. 'page 2, paragraph 3'.",
    )


class Dependent(StrictModel):
    """A person financially dependent on the client."""

    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="Dependent's full name, if known.",
    )
    age: int | None = Field(
        default=None,
        ge=0,
        le=120,
        description="Dependent's age in years.",
    )
    relationship: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
        description="Relationship to the client, e.g. spouse, child, parent.",
    )


class FinancialGoal(StrictModel):
    """A stated investment or financial planning objective."""

    description: str = Field(
        ...,
        min_length=1,
        max_length=500,
        description="Plain-language description of the goal, e.g. 'Fund college education'.",
    )
    target_amount_usd: float | None = Field(
        default=None,
        ge=0,
        description="Optional target amount in USD; omit when not specified in source material.",
    )
    target_year: int | None = Field(
        default=None,
        ge=datetime.now(timezone.utc).year,
        le=datetime.now(timezone.utc).year + 100,
        description="Optional target year for achieving the goal.",
    )
    priority: QuestionPriority = Field(
        default=QuestionPriority.SHOULD_ASK,
        description="Relative importance of this goal for planning purposes.",
    )


class MissingInformation(StrictModel):
    """A profile field that is absent, ambiguous, or insufficient for KYC/onboarding."""

    field_key: str = Field(
        ...,
        min_length=1,
        max_length=100,
        pattern=r"^[a-z][a-z0-9_]*$",
        description="Stable machine-readable identifier, e.g. 'risk_tolerance'.",
    )
    label: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="Human-readable label shown to the advisor.",
    )
    severity: MissingInformationSeverity = Field(
        ...,
        description="Impact of this gap on onboarding readiness.",
    )
    reason: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Why the field is considered missing or incomplete.",
    )
    current_value: str | None = Field(
        default=None,
        max_length=500,
        description="Partial or conflicting value if one exists.",
    )
    suggested_resolution: str | None = Field(
        default=None,
        max_length=1000,
        description="Recommended next step to resolve the gap.",
    )


class FollowUpQuestion(StrictModel):
    """An advisor-facing question generated to close a profile or KYC gap."""

    id: str = Field(
        default_factory=lambda: str(uuid4()),
        min_length=1,
        max_length=64,
        description="Stable identifier for tracking edits and dismissals in the UI.",
    )
    field_key: str = Field(
        ...,
        min_length=1,
        max_length=100,
        pattern=r"^[a-z][a-z0-9_]*$",
        description="Profile field this question is intended to clarify.",
    )
    priority: QuestionPriority = Field(
        ...,
        description="How urgently the advisor should ask this question.",
    )
    question_text: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Client-appropriate question wording for the advisor to use.",
    )
    rationale: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Internal justification for compliance and advisor context.",
    )
    expected_answer_type: ExpectedAnswerType = Field(
        default=ExpectedAnswerType.TEXT,
        description="Expected shape of the client's answer.",
    )
    dismissed: bool = Field(
        default=False,
        description="True when the advisor explicitly dismisses this question in HITL review.",
    )


# ---------------------------------------------------------------------------
# Primary aggregate
# ---------------------------------------------------------------------------


class ClientProfile(ExtensibleModel):
    """Structured client profile produced by extraction and refined by the advisor.

    This is the top-level domain object returned by the onboarding agent.
    Optional provenance maps and metadata support auditability without
    polluting the core advisor-facing fields.
    """

    client_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="Client's full legal or preferred name as stated in source material.",
        examples=["Jordan Lee", "Riverstone Family Trust"],
    )
    age: int | None = Field(
        default=None,
        ge=0,
        le=120,
        description="Client age in years; prefer explicit DOB in source when available.",
        examples=[42, 65],
    )
    occupation: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
        description="Current job title, profession, or primary source of employment income.",
        examples=["Software engineer", "Retired teacher"],
    )
    risk_tolerance: RiskTolerance = Field(
        default=RiskTolerance.UNKNOWN,
        description="Stated or inferred willingness to accept investment risk and volatility.",
    )
    financial_goals: list[FinancialGoal] = Field(
        default_factory=list,
        max_length=20,
        description="Investment and planning objectives mentioned by or inferred for the client.",
    )
    dependents: list[Dependent] = Field(
        default_factory=list,
        max_length=20,
        description="People financially dependent on the client.",
    )
    liquidity_needs: LiquidityNeeds = Field(
        default=LiquidityNeeds.UNKNOWN,
        description="How soon the client may need access to invested funds.",
    )
    investment_horizon: InvestmentHorizon = Field(
        default=InvestmentHorizon.UNKNOWN,
        description="Expected investment time horizon before major withdrawals.",
    )
    missing_information: list[MissingInformation] = Field(
        default_factory=list,
        description="Gaps, ambiguities, or insufficient fields identified during onboarding.",
    )
    followup_questions: list[FollowUpQuestion] = Field(
        default_factory=list,
        description="Prioritized questions for the advisor to ask the client.",
    )

    # Extensibility hooks
    schema_version: str = Field(
        default="1.0.0",
        pattern=r"^\d+\.\d+\.\d+$",
        description="Semantic version of this schema; bump when fields change.",
    )
    field_evidence: dict[str, FieldEvidence] = Field(
        default_factory=dict,
        description="Optional per-field provenance keyed by field name, e.g. 'client_name'.",
    )
    advisor_notes: str | None = Field(
        default=None,
        max_length=4000,
        description="Free-text notes added by the advisor during human review.",
    )
    last_updated_at: datetime | None = Field(
        default=None,
        description="UTC timestamp of the most recent profile modification.",
    )

    @field_validator("financial_goals", "dependents", "missing_information", "followup_questions", mode="before")
    @classmethod
    def coerce_none_to_empty_list(cls, value: Any) -> list[Any]:
        """Normalize null JSON payloads to empty lists."""
        return [] if value is None else value

    @field_validator("client_name", "occupation", mode="before")
    @classmethod
    def normalize_blank_strings_to_none(cls, value: Any) -> Any:
        """Treat whitespace-only strings as absent values."""
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("missing_information")
    @classmethod
    def validate_unique_missing_field_keys(cls, items: list[MissingInformation]) -> list[MissingInformation]:
        """Prevent duplicate gap entries for the same field."""
        keys = [item.field_key for item in items]
        if len(keys) != len(set(keys)):
            raise ValueError("missing_information contains duplicate field_key values")
        return items

    @field_validator("followup_questions")
    @classmethod
    def validate_unique_question_ids(cls, items: list[FollowUpQuestion]) -> list[FollowUpQuestion]:
        """Ensure each follow-up question has a distinct identifier."""
        ids = [item.id for item in items]
        if len(ids) != len(set(ids)):
            raise ValueError("followup_questions contains duplicate id values")
        return items

    @model_validator(mode="after")
    def validate_followups_reference_missing_fields(self) -> Self:
        """Warn-level consistency: follow-ups should map to declared gaps when possible."""
        if not self.followup_questions:
            return self

        missing_keys = {item.field_key for item in self.missing_information}
        if not missing_keys:
            return self

        orphan_keys = {
            question.field_key
            for question in self.followup_questions
            if question.field_key not in missing_keys
        }
        if orphan_keys:
            # Soft constraint: allow orphans for advisor-added questions, but block
            # when every follow-up is orphaned and gaps exist (likely agent error).
            active_questions = [q for q in self.followup_questions if not q.dismissed]
            if active_questions and all(q.field_key in orphan_keys for q in active_questions):
                raise ValueError(
                    "All active followup_questions reference field_keys not present in missing_information"
                )
        return self

    @property
    def blocking_gaps(self) -> list[MissingInformation]:
        """Return gaps that block onboarding completion."""
        return [gap for gap in self.missing_information if gap.severity == MissingInformationSeverity.BLOCKING]

    @property
    def active_followup_questions(self) -> list[FollowUpQuestion]:
        """Return follow-up questions not dismissed by the advisor."""
        return [question for question in self.followup_questions if not question.dismissed]

    @property
    def completeness_ratio(self) -> float:
        """Rough completeness score based on core scalar fields being populated."""
        core_fields = [
            self.client_name,
            self.age,
            self.occupation,
            self.risk_tolerance != RiskTolerance.UNKNOWN,
            bool(self.financial_goals),
            self.liquidity_needs != LiquidityNeeds.UNKNOWN,
            self.investment_horizon != InvestmentHorizon.UNKNOWN,
        ]
        populated = sum(1 for field in core_fields if field)
        return round(populated / len(core_fields), 4)

    def touch(self) -> Self:
        """Update the last-modified timestamp; call after advisor edits."""
        self.last_updated_at = datetime.now(timezone.utc)
        return self
