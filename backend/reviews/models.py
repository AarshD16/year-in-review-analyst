from django.db import models


class ReviewWorkspace(models.Model):
    SCOPE_CHOICES = [("individual", "Individual"), ("team", "Team")]

    slug = models.SlugField(max_length=64, unique=True, db_index=True)
    fixture_key = models.CharField(max_length=64, default="individual-2025")
    title = models.CharField(max_length=200)
    scope = models.CharField(max_length=16, choices=SCOPE_CHOICES, default="individual")
    review_year = models.PositiveIntegerField(default=2025, db_index=True)
    revision_version = models.PositiveIntegerField(default=1)
    october_leave_days = models.PositiveIntegerField(default=0)
    team_clarification_note = models.TextField(blank=True, default="")
    include_prior_year_comparison = models.BooleanField(default=False)
    strict_privacy_redaction = models.BooleanField(default=True)
    active_topic = models.CharField(max_length=200, default="Autumn Output & Energy")
    active_period = models.CharField(max_length=120, default="Sept–Nov 2025")
    last_thought_steps = models.JSONField(default=list, blank=True)
    ai_report_summary = models.TextField(blank=True, default="")
    ai_story_override = models.JSONField(default=dict, blank=True)
    ai_provider_meta = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["slug"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(october_leave_days__lte=20),
                name="october_leave_days_max_20",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.slug} ({self.scope})"


class EvidenceSource(models.Model):
    STATUS_CHOICES = [
        ("parsed", "Parsed"),
        ("partial_failure", "Partial Failure"),
        ("unreadable", "Unreadable"),
    ]

    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="sources")
    source_key = models.CharField(max_length=100)
    filename = models.CharField(max_length=255)
    kind = models.CharField(max_length=32, default="journal")
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="parsed")
    status_note = models.TextField(blank=True, default="")
    is_private = models.BooleanField(default=False)
    is_user_context = models.BooleanField(default=False)
    contributor = models.CharField(max_length=120, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["workspace", "source_key"], name="uniq_source_per_workspace"),
        ]
        indexes = [
            models.Index(fields=["workspace", "kind"], name="idx_src_ws_kind"),
            models.Index(fields=["workspace", "is_private"], name="idx_src_ws_priv"),
        ]


class RecordEntry(models.Model):
    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="entries")
    source = models.ForeignKey(EvidenceSource, on_delete=models.CASCADE, related_name="entries")
    entry_key = models.CharField(max_length=100)
    date = models.CharField(max_length=16, null=True, blank=True, db_index=True)
    year = models.IntegerField(null=True, blank=True, db_index=True)
    month_index = models.IntegerField(null=True, blank=True)
    summary = models.CharField(max_length=300)
    raw_excerpt = models.TextField()
    locator = models.CharField(max_length=255)
    contributor = models.CharField(max_length=120, blank=True, default="")
    is_private = models.BooleanField(default=False)
    is_user_context = models.BooleanField(default=False)
    duplicate_group_id = models.CharField(max_length=100, blank=True, default="")
    metrics = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["workspace", "entry_key"], name="uniq_entry_per_workspace"),
        ]
        indexes = [
            models.Index(fields=["workspace", "year", "month_index"], name="idx_entry_ws_ym"),
        ]


class DuplicateCandidate(models.Model):
    RESOLUTION_CHOICES = [
        ("pending", "Pending"),
        ("merged_duplicate", "Merged Duplicate"),
        ("kept_distinct", "Kept Distinct"),
    ]

    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="duplicates")
    dup_key = models.CharField(max_length=100)
    entry_key_a = models.CharField(max_length=100)
    entry_key_b = models.CharField(max_length=100)
    title = models.CharField(max_length=255)
    similarity_reason = models.TextField()
    resolution = models.CharField(max_length=24, choices=RESOLUTION_CHOICES, default="pending")

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["workspace", "dup_key"], name="uniq_dup_per_workspace"),
        ]


class FindingState(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("revised", "Revised"),
        ("dismissed", "Dismissed"),
    ]

    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="finding_states")
    finding_key = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    is_private = models.BooleanField(default=False)
    custom_interpretation = models.TextField(blank=True, default="")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["workspace", "finding_key"], name="uniq_finding_state_ws"),
        ]


class QuestionTurn(models.Model):
    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="questions")
    question = models.TextField()
    carried_topic = models.CharField(max_length=200)
    carried_period = models.CharField(max_length=120)
    answer = models.TextField()
    citations = models.JSONField(default=list, blank=True)
    clarification_prompt = models.TextField(blank=True, default="")
    is_revised = models.BooleanField(default=False)
    used_ai = models.BooleanField(default=False)
    created_at_label = models.CharField(max_length=32, default="Just now")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]


class RevisionEvent(models.Model):
    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="revisions")
    label = models.CharField(max_length=300)
    user_context = models.TextField()
    affected_regions = models.JSONField(default=list, blank=True)
    timestamp_label = models.CharField(max_length=32, default="Just now")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-id"]


class PlanActionOverride(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("edited", "Edited"),
        ("stale_justification", "Stale Justification"),
        ("removed", "Removed"),
    ]

    workspace = models.ForeignKey(ReviewWorkspace, on_delete=models.CASCADE, related_name="plan_overrides")
    action_key = models.CharField(max_length=100)
    title = models.CharField(max_length=300, blank=True, default="")
    first_step = models.TextField(blank=True, default="")
    owner = models.CharField(max_length=120, blank=True, default="")
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="edited")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["workspace", "action_key"], name="uniq_plan_override_ws"),
        ]
