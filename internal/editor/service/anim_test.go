package service_test

import (
	"errors"
	"testing"

	"claude-pixel/internal/editor/port"
	"claude-pixel/internal/editor/service"
)

type stubAnim struct {
	listFn func(string) ([]port.AnimRow, error)
}

func (s stubAnim) ListByKind(k string) ([]port.AnimRow, error) { return s.listFn(k) }

func TestAnim_List_DelegatesToStore(t *testing.T) {
	called := ""
	want := []port.AnimRow{{ID: "orc_idle"}}
	svc := service.NewAnim(stubAnim{listFn: func(k string) ([]port.AnimRow, error) {
		called = k
		return want, nil
	}})
	got, err := svc.List("orc")
	if err != nil {
		t.Fatal(err)
	}
	if called != "orc" {
		t.Fatalf("kind passed: %q", called)
	}
	if len(got) != 1 || got[0].ID != "orc_idle" {
		t.Fatalf("rows: %+v", got)
	}
}

func TestAnim_List_PropagatesError(t *testing.T) {
	svc := service.NewAnim(stubAnim{listFn: func(string) ([]port.AnimRow, error) {
		return nil, errors.New("boom")
	}})
	if _, err := svc.List("orc"); err == nil {
		t.Fatal("want error")
	}
}

func TestAnim_List_RejectsEmptyKind(t *testing.T) {
	svc := service.NewAnim(stubAnim{listFn: func(string) ([]port.AnimRow, error) {
		t.Fatal("store should not be called")
		return nil, nil
	}})
	if _, err := svc.List(""); err == nil {
		t.Fatal("want error for empty kind")
	}
}
