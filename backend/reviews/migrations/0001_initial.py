from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ReviewWorkspace",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("slug", models.SlugField(max_length=64, unique=True)),
                ("fixture_key", models.CharField(default="individual-2025", max_length=64)),
                ("title", models.CharField(max_length=200)),
                ("scope", models.CharField(choices=[("individual", "Individual"), ("team", "Team")], default="individual", max_length=16)),
                ("review_year", models.PositiveIntegerField(db_index=True, default=2025)),
                ("revision_version", models.PositiveIntegerField(default=1)),
                ("october_leave_days", models.PositiveIntegerField(default=0)),
                ("team_clarification_note", models.TextField(blank=True, default="")),
                ("include_prior_year_comparison", models.BooleanField(default=False)),
                ("strict_privacy_redaction", models.BooleanField(default=True)),
                ("active_topic", models.CharField(default="Autumn Output & Energy", max_length=200)),
                ("active_period", models.CharField(default="Sept–Nov 2025", max_length=120)),
                ("last_thought_steps", models.JSONField(blank=True, default=list)),
                ("ai_report_summary", models.TextField(blank=True, default="")),
                ("ai_story_override", models.JSONField(blank=True, default=dict)),
                ("ai_provider_meta", models.JSONField(blank=True, default=dict)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["slug"]},
        ),
        migrations.AddConstraint(
            model_name="reviewworkspace",
            constraint=models.CheckConstraint(condition=models.Q(("october_leave_days__lte", 20)), name="october_leave_days_max_20"),
        ),
        migrations.CreateModel(
            name="EvidenceSource",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("source_key", models.CharField(max_length=100)),
                ("filename", models.CharField(max_length=255)),
                ("kind", models.CharField(default="journal", max_length=32)),
                ("status", models.CharField(choices=[("parsed", "Parsed"), ("partial_failure", "Partial Failure"), ("unreadable", "Unreadable")], default="parsed", max_length=24)),
                ("status_note", models.TextField(blank=True, default="")),
                ("is_private", models.BooleanField(default=False)),
                ("is_user_context", models.BooleanField(default=False)),
                ("contributor", models.CharField(blank=True, default="", max_length=120)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="sources", to="reviews.reviewworkspace")),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.AddConstraint(
            model_name="evidencesource",
            constraint=models.UniqueConstraint(fields=("workspace", "source_key"), name="uniq_source_per_workspace"),
        ),
        migrations.AddIndex(
            model_name="evidencesource",
            index=models.Index(fields=["workspace", "kind"], name="idx_src_ws_kind"),
        ),
        migrations.AddIndex(
            model_name="evidencesource",
            index=models.Index(fields=["workspace", "is_private"], name="idx_src_ws_priv"),
        ),
        migrations.CreateModel(
            name="RecordEntry",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("entry_key", models.CharField(max_length=100)),
                ("date", models.CharField(blank=True, db_index=True, max_length=16, null=True)),
                ("year", models.IntegerField(blank=True, db_index=True, null=True)),
                ("month_index", models.IntegerField(blank=True, null=True)),
                ("summary", models.CharField(max_length=300)),
                ("raw_excerpt", models.TextField()),
                ("locator", models.CharField(max_length=255)),
                ("contributor", models.CharField(blank=True, default="", max_length=120)),
                ("is_private", models.BooleanField(default=False)),
                ("is_user_context", models.BooleanField(default=False)),
                ("duplicate_group_id", models.CharField(blank=True, default="", max_length=100)),
                ("metrics", models.JSONField(blank=True, default=dict)),
                ("source", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="entries", to="reviews.evidencesource")),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="entries", to="reviews.reviewworkspace")),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.AddConstraint(
            model_name="recordentry",
            constraint=models.UniqueConstraint(fields=("workspace", "entry_key"), name="uniq_entry_per_workspace"),
        ),
        migrations.AddIndex(
            model_name="recordentry",
            index=models.Index(fields=["workspace", "year", "month_index"], name="idx_entry_ws_ym"),
        ),
        migrations.CreateModel(
            name="DuplicateCandidate",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("dup_key", models.CharField(max_length=100)),
                ("entry_key_a", models.CharField(max_length=100)),
                ("entry_key_b", models.CharField(max_length=100)),
                ("title", models.CharField(max_length=255)),
                ("similarity_reason", models.TextField()),
                ("resolution", models.CharField(choices=[("pending", "Pending"), ("merged_duplicate", "Merged Duplicate"), ("kept_distinct", "Kept Distinct")], default="pending", max_length=24)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="duplicates", to="reviews.reviewworkspace")),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.AddConstraint(
            model_name="duplicatecandidate",
            constraint=models.UniqueConstraint(fields=("workspace", "dup_key"), name="uniq_dup_per_workspace"),
        ),
        migrations.CreateModel(
            name="FindingState",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("finding_key", models.CharField(max_length=100)),
                ("status", models.CharField(choices=[("active", "Active"), ("revised", "Revised"), ("dismissed", "Dismissed")], default="active", max_length=20)),
                ("is_private", models.BooleanField(default=False)),
                ("custom_interpretation", models.TextField(blank=True, default="")),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="finding_states", to="reviews.reviewworkspace")),
            ],
        ),
        migrations.AddConstraint(
            model_name="findingstate",
            constraint=models.UniqueConstraint(fields=("workspace", "finding_key"), name="uniq_finding_state_ws"),
        ),
        migrations.CreateModel(
            name="QuestionTurn",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("question", models.TextField()),
                ("carried_topic", models.CharField(max_length=200)),
                ("carried_period", models.CharField(max_length=120)),
                ("answer", models.TextField()),
                ("citations", models.JSONField(blank=True, default=list)),
                ("clarification_prompt", models.TextField(blank=True, default="")),
                ("is_revised", models.BooleanField(default=False)),
                ("used_ai", models.BooleanField(default=False)),
                ("created_at_label", models.CharField(default="Just now", max_length=32)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="questions", to="reviews.reviewworkspace")),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.CreateModel(
            name="RevisionEvent",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("label", models.CharField(max_length=300)),
                ("user_context", models.TextField()),
                ("affected_regions", models.JSONField(blank=True, default=list)),
                ("timestamp_label", models.CharField(default="Just now", max_length=32)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="revisions", to="reviews.reviewworkspace")),
            ],
            options={"ordering": ["-id"]},
        ),
        migrations.CreateModel(
            name="PlanActionOverride",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("action_key", models.CharField(max_length=100)),
                ("title", models.CharField(blank=True, default="", max_length=300)),
                ("first_step", models.TextField(blank=True, default="")),
                ("owner", models.CharField(blank=True, default="", max_length=120)),
                ("status", models.CharField(choices=[("active", "Active"), ("edited", "Edited"), ("stale_justification", "Stale Justification"), ("removed", "Removed")], default="edited", max_length=24)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="plan_overrides", to="reviews.reviewworkspace")),
            ],
        ),
        migrations.AddConstraint(
            model_name="planactionoverride",
            constraint=models.UniqueConstraint(fields=("workspace", "action_key"), name="uniq_plan_override_ws"),
        ),
    ]
