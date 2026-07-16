"""add reusable trip invite links

Revision ID: 2f2c5b1a9d10
Revises: 4e444b9a3b35
Create Date: 2026-07-16 00:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "2f2c5b1a9d10"
down_revision = "4e444b9a3b35"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "tripinvitelink",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("token", sa.String(), nullable=False),
        sa.Column("trip_id", sa.Integer(), nullable=False),
        sa.Column("created_by", sa.String(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("expires_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["trip_id"], ["trip.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["created_by"], ["user.username"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("token"),
        sa.UniqueConstraint("trip_id"),
    )
    op.create_index("ix_tripinvitelink_token", "tripinvitelink", ["token"], unique=True)
    op.create_index("ix_tripinvitelink_trip_id", "tripinvitelink", ["trip_id"], unique=True)


def downgrade():
    op.drop_index("ix_tripinvitelink_trip_id", table_name="tripinvitelink")
    op.drop_index("ix_tripinvitelink_token", table_name="tripinvitelink")
    op.drop_table("tripinvitelink")
