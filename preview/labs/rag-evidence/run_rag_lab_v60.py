#!/usr/bin/env python3
"""Урок 83: функциональная замена RAG v60, НЕ исторический оригинал.

Запуск: python3 run_rag_lab_v60.py
Без сторонних библиотек. Только синтетические учебные данные.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STOP = {"в", "на", "по", "и", "из", "ли", "до", "для", "что", "как", "какой", "какая",
        "какое", "такое", "чего", "сколько", "это", "есть", "после", "у", "с", "о", "а", "the", "atlas", "academy"}

def tokens(text):
    return set(re.findall(r"[a-zа-яё0-9]+", text.lower())) - STOP

def retrieve(question, documents):
    q = tokens(question)
    scored = [(len(q & tokens(doc["text"])), doc) for doc in documents]
    score, doc = max(scored, key=lambda item: item[0])
    # Отказ при отсутствии текстового свидетельства.
    return doc if score >= (2 if len(q) >= 2 else 1) else None

def main():
    corpus = json.loads((ROOT / "corpus_v60.json").read_text(encoding="utf-8"))
    assert corpus["kind"] == "functional_replacement"
    docs = corpus["documents"]
    cases = corpus["cases"]
    assert len(docs) == 10 and len(cases) == 10
    assert len({d["id"] for d in docs}) == 10
    assert sum(c["answer_doc"] is None for c in cases) == 2
    passed = 0
    for case in cases:
        doc = retrieve(case["query"], docs)
        actual = doc["id"] if doc else None
        expected = case["answer_doc"]
        ok = actual == expected
        passed += ok
        evidence = doc["text"] if doc else "ОТКАЗ: в корпусе нет подтверждения"
        print(f'{"PASS" if ok else "FAIL"} {case["id"]}: {evidence}')
    negatives = ["Как сохранить пароль после перезагрузки?", "Какой SHA у ROAD?"]
    negative_passed = sum(retrieve(q, docs) is None for q in negatives)
    print(f"Негативные проверки: {negative_passed}/{len(negatives)}")
    print(f"ИТОГО: {passed}/{len(cases)}; ответы=8; обоснованные отказы=2")
    if negative_passed != len(negatives):
        raise SystemExit(1)
    if passed != len(cases):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
