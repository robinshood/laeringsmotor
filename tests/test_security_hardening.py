"""Security regression tests for markdown XSS, path traversal, and fetch validation."""

from __future__ import annotations

from pathlib import Path

import pytest

from agent.tools import read_page
from app.main import simple_markdown_html
from scripts.fetch_source import fetch_url_to_raw


def test_markdown_blocks_javascript_uri_and_attribute_breakout() -> None:
    md_js = "[click](javascript:alert(1))"
    html_js = simple_markdown_html(md_js)
    assert "javascript:" not in html_js.lower()
    assert 'href="#"' in html_js

    md_attr = '[click](https://example.com" onmouseover="alert(1))'
    html_attr = simple_markdown_html(md_attr)
    assert 'onmouseover="' not in html_attr
    assert "&quot;" in html_attr


def test_markdown_keeps_valid_https_and_internal_md_links() -> None:
    html_ext = simple_markdown_html("[Docs](https://example.com/a?b=1&c=2)")
    assert 'href="https://example.com/a?b=1&amp;c=2"' in html_ext

    html_int = simple_markdown_html("[KV](concept-kv-cache.md)")
    assert 'href="/moduler/wiki/concept-kv-cache"' in html_int


def test_read_page_blocks_sibling_prefix_traversal(tmp_path: Path) -> None:
    wiki_dir = tmp_path / "wiki"
    sibling_dir = tmp_path / "wiki-secret"
    wiki_dir.mkdir()
    sibling_dir.mkdir()
    (sibling_dir / "leak.md").write_text("# secret", encoding="utf-8")

    res = read_page("../wiki-secret/leak.md", wiki_root=wiki_dir)
    assert res["found"] is False


def test_fetch_url_to_raw_rejects_bad_scheme_and_source_id() -> None:
    with pytest.raises(ValueError, match="http"):
        fetch_url_to_raw("file:///etc/passwd")

    with pytest.raises(ValueError, match="source_id"):
        fetch_url_to_raw("https://example.com", source_id="../evil")
