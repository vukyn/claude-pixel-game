package adapter

import (
	"context"
	"fmt"
	"strings"

	"claude-pixel/internal/anim"
	"claude-pixel/internal/editor/port"
	"claude-pixel/internal/storage"
)

type SQLiteAnim struct{ repo *storage.Repository[anim.AnimationSpec] }

func NewSQLiteAnim(repo *storage.Repository[anim.AnimationSpec]) *SQLiteAnim {
	return &SQLiteAnim{repo: repo}
}

func (s *SQLiteAnim) ListByKind(kind string) ([]port.AnimRow, error) {
	all, err := s.repo.List(context.Background())
	if err != nil {
		return nil, fmt.Errorf("sqliteanim: list: %w", err)
	}
	prefix := kind + "_"
	out := make([]port.AnimRow, 0, len(all))
	for _, a := range all {
		if !a.IsEnemy {
			continue
		}
		if !strings.HasPrefix(a.ID, prefix) {
			continue
		}
		out = append(out, port.AnimRow{
			ID:         a.ID,
			Path:       a.Path,
			FrameW:     a.FrameW,
			FrameH:     a.FrameH,
			FrameCount: a.FrameCount,
			DurationMs: a.DurationMs,
			Loop:       a.Loop,
			GridCols:   a.GridCols,
			GridRows:   a.GridRows,
			PickRow:    a.PickRow,
			PickCol:    a.PickCol,
		})
	}
	return out, nil
}
