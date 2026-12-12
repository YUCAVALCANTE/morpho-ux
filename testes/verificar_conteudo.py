"""Confere a estrutura do conteúdo do Morpho.ux antes de publicar.

- conteudo/modulos.json tem os 12 módulos do GDD, numerados de 1 a 12, nos 4 atos;
- toda missão citada num módulo existe em conteudo/missoes/ e aponta de volta para o módulo certo;
- todo texto {pt, en} tem as duas línguas, sem campo vazio;
- toda missão começa com uma etapa "Antes de começar" (tipo conceitos) que explica os termos;
- cada etapa e cada transferência tem exatamente 3 pistas (pergunta, exemplo parcial, demonstração)
  e um tipo de etapa que existe em js/missoes/;
- cada grupo de opções de resposta tem exatamente uma certa; respostas de classificar e zonas apontam para algo que existe;
- todo personagem que fala existe e todo conceito citado existe na biblioteca;
- todo arquivo do jogo está na lista BASICO do sw.js (para funcionar offline).

Uso: python testes/verificar_conteudo.py
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
erros = []


def erro(msg):
    erros.append(msg)


def ler(p):
    return json.loads((RAIZ / p).read_text(encoding="utf-8"))


def textos(no, caminho):
    """Procura objetos {pt, en} e confere as duas línguas."""
    if isinstance(no, dict):
        if "pt" in no or "en" in no:
            for l in ("pt", "en"):
                if not isinstance(no.get(l), str) or not no[l].strip():
                    erro(f"{caminho}: falta texto em '{l}'")
            return
        for k, v in no.items():
            textos(v, f"{caminho}.{k}")
    elif isinstance(no, list):
        for i, v in enumerate(no):
            textos(v, f"{caminho}[{i}]")


def uma_certa(lista, caminho):
    certas = sum(1 for o in lista if o.get("ok"))
    if certas != 1:
        erro(f"{caminho}: {certas} opções certas (deve haver exatamente 1)")


TIPOS = {p.stem for p in (RAIZ / "js/missoes").glob("*.js")} - {"index"}
indice = (RAIZ / "js/missoes/index.js").read_text(encoding="utf-8")
for tp in TIPOS:
    if f"./{tp}.js" not in indice:
        erro(f"js/missoes/index.js: tipo {tp} não registrado")

modulos = ler("conteudo/modulos.json")
bib = {c["id"] for c in ler("conteudo/biblioteca.json")["conceitos"]}
personagens = set(ler("conteudo/personagens.json"))
textos(modulos, "modulos.json")
textos(ler("conteudo/biblioteca.json"), "biblioteca.json")
textos(ler("conteudo/personagens.json"), "personagens.json")

ns = [m["n"] for m in modulos["modulos"]]
if ns != list(range(1, 13)):
    erro("modulos.json: os módulos devem ser 1 a 12, em ordem")
atos = {a["id"] for a in modulos["atos"]}
if len(atos) != 4:
    erro("modulos.json: devem existir 4 atos")
for m in modulos["modulos"]:
    if m["ato"] not in atos:
        erro(f"módulo {m['n']}: ato desconhecido {m['ato']}")
for c in ler("conteudo/biblioteca.json")["conceitos"]:
    if c["modulo"] not in ns:
        erro(f"conceito {c['id']}: módulo {c['modulo']} não existe")

citadas = {mid: m["n"] for m in modulos["modulos"] for mid in m["missoes"]}
for mid in modulos["ordemSugerida"]:
    if mid not in citadas:
        erro(f"ordemSugerida: {mid} não está em nenhum módulo")
arquivos = {p.stem for p in (RAIZ / "conteudo/missoes").glob("*.json")}
if arquivos != set(citadas):
    erro(f"missões sem módulo ou módulo sem arquivo: {sorted(arquivos ^ set(citadas))}")


def conferir_etapa(e, caminho):
    tipo = e.get("tipo")
    if tipo == "conceitos":
        if e.get("pistas"):
            erro(f"{caminho}: etapa de conceitos não tem pistas")
        for i, c in enumerate(e.get("cartoes", [])):
            for campo in ("termo", "simples", "diaADia"):
                if campo not in c:
                    erro(f"{caminho}.cartoes[{i}]: falta {campo}")
    elif len(e.get("pistas", [])) != 3:
        erro(f"{caminho}: precisa de 3 pistas")
    if tipo not in TIPOS:
        erro(f"{caminho}: tipo de etapa desconhecido {tipo}")
    if "fala" in e and e["fala"]["quem"] not in personagens:
        erro(f"{caminho}: personagem {e['fala']['quem']} não existe")
    if tipo == "classificar":
        cats = {c["id"] for c in e["categorias"]}
        for i, it in enumerate(e["itens"]):
            if it["certo"] not in cats:
                erro(f"{caminho}.itens[{i}]: categoria {it['certo']} não existe")
    if tipo == "telas" and e.get("acao") == "marcar":
        reais = [z for z in e["zonas"] if z["problema"]]
        if e["minimo"] > len(reais):
            erro(f"{caminho}: mínimo maior que o número de problemas reais")
        if len(reais) == len(e["zonas"]):
            erro(f"{caminho}: precisa de ao menos uma zona que não é problema")
    if tipo == "evidencia":
        uma_certa(e["opcoes"], f"{caminho}.opcoes")
    if tipo == "foco" and sorted(e["inicial"]) != sorted(e["certa"]):
        erro(f"{caminho}: ordem inicial e certa têm elementos diferentes")
    if tipo == "arvore":
        def ids_arvore(nos):
            for n in nos:
                yield n["id"]
                yield from ids_arvore(n.get("filhos", []))
        def folhas(nos):
            for n in nos:
                if n.get("filhos"):
                    yield from folhas(n["filhos"])
                else:
                    yield n["id"]
        todos = list(ids_arvore(e["arvore"]))
        if len(todos) != len(set(todos)):
            erro(f"{caminho}: ids repetidos na árvore")
        if e["alvo"] not in set(folhas(e["arvore"])):
            erro(f"{caminho}: o alvo {e['alvo']} precisa ser uma folha da árvore")
        for k, v in e.get("procuraram", {}).items():
            if k not in todos:
                erro(f"{caminho}: procuraram cita {k}, que não está na árvore")
            if not 0 < v <= e["participantes"]:
                erro(f"{caminho}: procuraram[{k}] fora de 1..participantes")
        if not 0 < e["acharam"] <= e["participantes"]:
            erro(f"{caminho}: acharam fora de 1..participantes")
    if tipo == "estrutura":
        grupos = {g["id"] for g in e["grupos"]}
        for it in e["itens"]:
            if not it["aceitos"] or not set(it["aceitos"]) <= grupos:
                erro(f"{caminho}: item {it['id']} aceita grupo inexistente")
            if it["grupoVotado"] not in it["aceitos"]:
                erro(f"{caminho}: o grupo mais votado de {it['id']} precisa ser aceito")
    if tipo == "wireframe":
        cat = {b["id"] for b in e["blocos"]}
        reg = e["regras"]
        citados = set(reg.get("visiveis", [])) | set(reg.get("ocultos", [])) | set(reg.get("grande", []))
        citados |= set(reg.get("noTopo", {}).get("ids", []))
        for lista in ("inicial", "solucao"):
            bl = [b["id"] for b in e[lista]]
            if not set(bl) <= cat or len(bl) != len(set(bl)):
                erro(f"{caminho}.{lista}: blocos repetidos ou fora do catálogo")
            if any(b["tamanho"] not in ("pequeno", "medio", "grande") for b in e[lista]):
                erro(f"{caminho}.{lista}: tamanho inválido")
        if not citados <= cat:
            erro(f"{caminho}: regras citam blocos fora do catálogo")
        chaves = {f"visivel:{i}" for i in reg.get("visiveis", [])} | {f"oculto:{i}" for i in reg.get("ocultos", [])}
        chaves |= {f"topo:{i}" for i in reg.get("noTopo", {}).get("ids", [])} | {f"grande:{i}" for i in reg.get("grande", [])}
        if reg.get("maxGrandes") is not None:
            chaves.add("maxGrandes")
        if chaves - set(e["fbs"]):
            erro(f"{caminho}: falta retorno (fbs) para {sorted(chaves - set(e['fbs']))}")


for mid, n in citadas.items():
    try:
        d = ler(f"conteudo/missoes/{mid}.json")
    except FileNotFoundError:
        erro(f"missão {mid}: arquivo não existe")
        continue
    textos(d, mid)
    if d["id"] != mid:
        erro(f"{mid}: id diferente do nome do arquivo")
    if d["modulo"] != n:
        erro(f"{mid}: aponta para o módulo {d['modulo']}, mas está no {n}")
    for f in d["abertura"] + [d["fecho"]]:
        if f["quem"] not in personagens:
            erro(f"{mid}: personagem {f['quem']} não existe")
    for c in d["conceitos"]:
        if c not in bib:
            erro(f"{mid}: conceito {c} não está na biblioteca")
    ids = [e["id"] for e in d["etapas"]]
    if len(ids) != len(set(ids)):
        erro(f"{mid}: ids de etapa repetidos")
    # Ninguém começa uma missão sem saber o que são os termos dela.
    if d["etapas"][0].get("tipo") != "conceitos":
        erro(f"{mid}: a primeira etapa deve ser \"Antes de começar\" (tipo conceitos)")
    else:
        ids_etapas = [e["id"] for e in d["etapas"][1:]]
        iniciais = [c for c in d["etapas"][0].get("cartoes", []) if "naEtapa" not in c]
        if len(iniciais) < 3:
            erro(f"{mid}: \"Antes de começar\" precisa apresentar pelo menos 3 termos logo no início")
        for c in d["etapas"][0].get("cartoes", []):
            if "naEtapa" in c and c["naEtapa"] not in ids_etapas:
                erro(f"{mid}: o termo {c['termo']['pt']} aponta para a etapa {c['naEtapa']}, que não existe")
    for i, e in enumerate(d["etapas"]):
        conferir_etapa(e, f"{mid}.etapas[{i}]")
    conferir_etapa(d["transferencia"], f"{mid}.transferencia")
    uma_certa(d["portfolio"]["opcoes"], f"{mid}.portfolio.opcoes")

# Offline: tudo o que o jogo carrega precisa estar no sw.js
sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
basico = set(re.findall(r'"([^"]+)"', sw[sw.index("BASICO"):sw.index("];")]))
esperados = {"index.html", "manifest.webmanifest"}
# js/vendor (biblioteca do Supabase) fica de fora: só carrega quando a pessoa entra na conta, com internet.
esperados |= {str(p.relative_to(RAIZ)) for p in (RAIZ / "js").rglob("*.js") if "vendor" not in p.parts}
esperados |= {str(p.relative_to(RAIZ)) for p in (RAIZ / "css").glob("*.css")}
esperados |= {str(p.relative_to(RAIZ)) for p in (RAIZ / "conteudo").rglob("*.json")}
for f in sorted(esperados - basico):
    erro(f"sw.js: falta {f} na lista BASICO")
for f in sorted(basico - {"./"}):
    if not (RAIZ / f).exists():
        erro(f"sw.js: {f} não existe")

if erros:
    print("Problemas no conteúdo:")
    for e in erros:
        print(" -", e)
    sys.exit(1)
print(f"Conteúdo ok: {len(ns)} módulos, {len(citadas)} missões, {len(bib)} conceitos.")
