package service

import (
	"errors"

	"claude-pixel/internal/editor/port"
)

type Anim struct{ store port.AnimStore }

func NewAnim(store port.AnimStore) *Anim { return &Anim{store: store} }

func (a *Anim) List(kind string) ([]port.AnimRow, error) {
	if kind == "" {
		return nil, errors.New("anim: kind required")
	}
	return a.store.ListByKind(kind)
}
