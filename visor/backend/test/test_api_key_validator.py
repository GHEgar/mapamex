from __future__ import annotations

from typing import Iterator, Optional

import pytest

from app.services import api_key_validator as validador

KEY_REAL = 'mk_priv_ABCDreal'
KEY_FALSA = 'mk_priv_ABCDfalsa'


@pytest.fixture
def llamadas(monkeypatch: pytest.MonkeyPatch) -> Iterator[list[str]]:
    registro: list[str] = []

    def remoto(
        plain_key: str, origin: Optional[str], ip: Optional[str], requested_layers: list[str],
    ) -> validador.ValidationResult:
        registro.append(plain_key)
        return validador.ValidationResult(valid=plain_key == KEY_REAL, key_id=1)

    monkeypatch.setattr(validador, '_validate_remote', remoto)
    validador.clear_cache()
    yield registro
    validador.clear_cache()


def test_key_con_mismo_prefijo_no_reusa_la_cache(llamadas: list[str]) -> None:
    assert validador.validate_api_key(KEY_REAL).valid
    assert not validador.validate_api_key(KEY_FALSA).valid
    assert llamadas == [KEY_REAL, KEY_FALSA]


def test_key_valida_se_sirve_de_la_cache(llamadas: list[str]) -> None:
    validador.validate_api_key(KEY_REAL)
    assert validador.validate_api_key(KEY_REAL).valid
    assert llamadas == [KEY_REAL]


def test_invalidar_por_prefijo_visible_vacia_la_cache(llamadas: list[str]) -> None:
    validador.validate_api_key(KEY_REAL)
    assert validador.invalidate_cache_for_prefix('mk_priv_ABCD') == 1
    validador.validate_api_key(KEY_REAL)
    assert llamadas == [KEY_REAL, KEY_REAL]
