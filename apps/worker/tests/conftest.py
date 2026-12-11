import sys
import types
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

# O pacote `supabase` não é necessário para testar a autenticação nem a listagem.
modulo = types.ModuleType("supabase")
modulo.Client = object
modulo.create_client = lambda *args, **kwargs: None
sys.modules.setdefault("supabase", modulo)
