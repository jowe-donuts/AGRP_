"""add student_id, employee_number, and email verification fields"""

from alembic import op
import sqlalchemy as sa

revision = "20261130_05_auth_ids_verification"
down_revision = "20261027_04_add_updated_at_timestamps"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("user") as batch_op:
        batch_op.add_column(sa.Column("student_id", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("employee_number", sa.String(), nullable=True))
        batch_op.add_column(
            sa.Column("is_email_verified", sa.Boolean(), server_default=sa.false(), nullable=False)
        )
        batch_op.add_column(sa.Column("verification_code", sa.String(), nullable=True))
        batch_op.add_column(sa.Column("verification_expires_at", sa.DateTime(), nullable=True))
        batch_op.create_index("ix_user_student_id", ["student_id"], unique=True)
        batch_op.create_index("ix_user_employee_number", ["employee_number"], unique=True)


def downgrade() -> None:
    with op.batch_alter_table("user") as batch_op:
        batch_op.drop_index("ix_user_employee_number")
        batch_op.drop_index("ix_user_student_id")
        batch_op.drop_column("verification_expires_at")
        batch_op.drop_column("verification_code")
        batch_op.drop_column("is_email_verified")
        batch_op.drop_column("employee_number")
        batch_op.drop_column("student_id")