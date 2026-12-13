import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.processing import listar_arquivos

cliente = TestClient(app)

ROTAS = [
    ("post", "/imports/analyze", {"codigo_municipio": "1", "exercicio": 2026, "arquivos": []}),
    ("post", "/imports/lotes/abc/process", None),
    ("post", "/jobs/process-pending", None),
]


@pytest.mark.parametrize("metodo,url,corpo", ROTAS)
def test_sem_token_configurado_recusa(monkeypatch, metodo, url, corpo):
    monkeypatch.delenv("WORKER_TOKEN", raising=False)
    resposta = getattr(cliente, metodo)(url, json=corpo, headers={"Authorization": "Bearer qualquer"})
    assert resposta.status_code == 503


@pytest.mark.parametrize("metodo,url,corpo", ROTAS)
@pytest.mark.parametrize("cabecalho", [None, "", "Bearer errado", "Basic segredo", "segredo"])
def test_sem_credencial_valida_recusa(monkeypatch, metodo, url, corpo, cabecalho):
    monkeypatch.setenv("WORKER_TOKEN", "segredo")
    headers = {} if cabecalho is None else {"Authorization": cabecalho}
    resposta = getattr(cliente, metodo)(url, json=corpo, headers=headers)
    assert resposta.status_code == 401


def test_health_continua_aberto(monkeypatch):
    monkeypatch.delenv("WORKER_TOKEN", raising=False)
    assert cliente.get("/health").status_code == 200


def test_analyze_com_token_funciona(monkeypatch):
    monkeypatch.setenv("WORKER_TOKEN", "segredo")
    corpo = {"codigo_municipio": "230", "exercicio": 2026, "arquivos": [{"nome_arquivo": "UG202601.BAS"}]}
    resposta = cliente.post("/imports/analyze", json=corpo, headers={"Authorization": "Bearer segredo"})
    assert resposta.status_code == 200
    assert resposta.json()["arquivos_detectados"][0]["layout_codigo"] == "108"


class ArmazenamentoFalso:
    def __init__(self, arvore):
        self.arvore = arvore

    def list(self, pasta):
        return self.arvore.get(pasta, [])


def test_listagem_inclui_subpastas():
    arvore = {
        "lote/original": [
            {"name": "UG202601.BAS", "id": "1", "metadata": {}},
            {"name": "sub", "id": None, "metadata": None},
        ],
        "lote/original/sub": [{"name": "GE202601.BAS", "id": "2", "metadata": {}}],
    }
    assert sorted(listar_arquivos(ArmazenamentoFalso(arvore), "lote/original")) == [
        "lote/original/UG202601.BAS",
        "lote/original/sub/GE202601.BAS",
    ]
