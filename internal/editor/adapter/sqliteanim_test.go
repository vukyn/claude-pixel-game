package adapter_test

import (
	"path/filepath"
	"strings"
	"testing"

	"claude-pixel/internal/anim"
	"claude-pixel/internal/config"
	"claude-pixel/internal/editor/adapter"
	"claude-pixel/internal/editor/port"
	"claude-pixel/internal/storage"
)

func newAnimRepo(t *testing.T) *storage.Repository[anim.AnimationSpec] {
	t.Helper()
	dbPath := filepath.Join(t.TempDir(), "test.db")
	db, err := storage.Open(&config.Config{DBPath: dbPath})
	if err != nil {
		t.Fatalf("open: %v", err)
	}
	t.Cleanup(func() { db.Close() })
	return storage.NewRepository[anim.AnimationSpec](db, anim.SpecMapper{})
}

func TestSQLiteAnim_ListByKind_FiltersPrefix(t *testing.T) {
	a := adapter.NewSQLiteAnim(newAnimRepo(t))
	rows, err := a.ListByKind("orc")
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) == 0 {
		t.Fatal("expected at least one orc_* row from seed")
	}
	for _, r := range rows {
		if !strings.HasPrefix(r.ID, "orc_") {
			t.Fatalf("row %q does not match prefix orc_", r.ID)
		}
	}
}

func TestSQLiteAnim_ListByKind_OnlyEnemyRows(t *testing.T) {
	a := adapter.NewSQLiteAnim(newAnimRepo(t))
	rows, err := a.ListByKind("soldier")
	if err != nil {
		t.Fatal(err)
	}
	// Soldier rows are is_player=1, not is_enemy=1, so filter must skip them.
	if len(rows) != 0 {
		t.Fatalf("expected 0 rows for soldier (player kind), got %d", len(rows))
	}
}

func TestSQLiteAnim_ListByKind_UnknownReturnsEmpty(t *testing.T) {
	a := adapter.NewSQLiteAnim(newAnimRepo(t))
	rows, err := a.ListByKind("ghost")
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 0 {
		t.Fatalf("want 0 rows, got %d", len(rows))
	}
}

func TestSQLiteAnim_ListByKind_FieldsCopied(t *testing.T) {
	a := adapter.NewSQLiteAnim(newAnimRepo(t))
	rows, err := a.ListByKind("orc")
	if err != nil {
		t.Fatal(err)
	}
	r := rows[0]
	if r.FrameW <= 0 || r.FrameH <= 0 || r.FrameCount <= 0 || r.DurationMs <= 0 {
		t.Fatalf("expected positive dims/count/duration: %+v", r)
	}
	if r.Path == "" {
		t.Fatalf("path missing: %+v", r)
	}
}

var _ port.AnimStore = (*adapter.SQLiteAnim)(nil)
