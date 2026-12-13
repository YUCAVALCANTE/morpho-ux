#!/usr/bin/env python3
"""Gera o texto que os buscadores leem no Morpho.ux.

O jogo é montado por JavaScript, então quem chega pela busca (e o robô do Google)
precisa de texto de verdade antes do JS rodar. Este script lê o conteúdo em
conteudo/ e escreve:

  1. no index.html, entre os marcadores <!-- seo:... -->, os dados estruturados
     (JSON-LD do tipo Course) e um resumo do curso com a lista dos 12 módulos;
  2. uma página estática por missão jogável em modulos/<endereco>/index.html,
     com os termos explicados, as etapas e o botão para jogar;
  3. a ementa do curso inteiro em ementa/index.html (os 12 módulos por ato).

Rode depois de mudar títulos, resumos, durações ou termos das missões:

    python3 ferramentas/gerar_seo.py

O CI roda `python3 ferramentas/gerar_seo.py --conferir` e falha se estiverem desatualizadas.
Padrão seguido: docs/seo-dos-jogos.md do repositório code-fauna.
"""
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = "https://yucavalcante.com/morpho-ux/"
TITULO = "Curso de UI e UX grátis, sem programar · Morpho.ux"
DESCRICAO = ("Curso de UI e UX grátis, do zero e sem programar: aprenda pesquisa, "
             "arquitetura da informação, wireframe e acessibilidade em missões curtas.")

# Endereço e título de busca de cada missão jogável. Cada página mira uma busca
# real de quem quer aprender o assunto.
PAGINAS = {
    "first-look": {
        "endereco": "diferenca-entre-ui-e-ux",
        "titulo": "Diferença entre UI e UX na prática: exercício grátis",
        "h1": "Diferença entre UI e UX, na prática",
        "busca": "diferença entre UI e UX",
    },
    "onde-esta-meu-jogo": {
        "endereco": "arquitetura-da-informacao",
        "titulo": "Arquitetura da informação e card sorting: exercício grátis",
        "h1": "Arquitetura da informação e card sorting, na prática",
        "busca": "arquitetura da informação",
    },
    "duas-entradas": {
        "endereco": "wireframe",
        "titulo": "Como fazer wireframe: exercício grátis de baixa fidelidade",
        "h1": "Como fazer um wireframe, na prática",
        "busca": "como fazer wireframe",
    },
    "informacao-invisivel": {
        "endereco": "acessibilidade-digital",
        "titulo": "Acessibilidade digital e WCAG na prática: exercício grátis",
        "h1": "Acessibilidade digital e WCAG, na prática",
        "busca": "acessibilidade digital",
    },
}

AUTOR = {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"}
FORNECEDOR = {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}


def ler(caminho):
    return json.loads((RAIZ / caminho).read_text(encoding="utf-8"))


def e(texto):
    return html.escape(texto, quote=True)


def pt(valor):
    return valor["pt"] if isinstance(valor, dict) else valor


def jsonld(dados):
    texto = json.dumps(dados, ensure_ascii=False, indent=1)
    return '<script type="application/ld+json">\n' + texto.replace("</", "<\\/") + "\n</script>"


def carregar():
    modulos = ler("conteudo/modulos.json")
    missoes = {}
    for m in modulos["modulos"]:
        for mid in m["missoes"]:
            missoes[mid] = ler(f"conteudo/missoes/{mid}.json")
    falta = set(missoes) - set(PAGINAS)
    if falta:
        sys.exit(f"Missão sem endereço de busca em PAGINAS: {', '.join(sorted(falta))}")
    return modulos, missoes


def termos(missao):
    antes = next((et for et in missao["etapas"] if et["tipo"] == "conceitos"), None)
    return antes["cartoes"] if antes else []


def etapas(missao):
    return [pt(et["titulo"]) for et in missao["etapas"] if et["tipo"] != "conceitos"]


def minutos_iso(minutos):
    h, m = divmod(minutos, 60)
    return "PT" + (f"{h}H" if h else "") + (f"{m}M" if m else "")


# ---------- index.html ----------

def bloco_cabeca(modulos, missoes):
    total = sum(m["duracao"] for m in missoes.values())
    dados = {
        "@context": "https://schema.org",
        "@type": "Course",
        "name": "Morpho.ux: curso de UI e UX grátis",
        "description": DESCRICAO,
        "url": SITE,
        "inLanguage": ["pt-BR", "en"],
        "isAccessibleForFree": True,
        "educationalLevel": "Iniciante",
        "teaches": [pt(m["competencia"]) for m in modulos["modulos"]],
        "image": SITE + "img/og.png",
        "provider": FORNECEDOR,
        "author": AUTOR,
        "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
        "hasCourseInstance": {
            "@type": "CourseInstance",
            "courseMode": "Online",
            "courseWorkload": minutos_iso(total),
        },
        "syllabusSections": [
            {"@type": "Syllabus", "name": f"Módulo {m['n']:02d} · {m['nome']}",
             "description": pt(m["competencia"])}
            for m in modulos["modulos"]
        ],
    }
    return jsonld(dados)


def bloco_corpo(modulos, missoes):
    linhas = [
        '<main class="seo-capa" id="conteudo">',
        '<p class="seo-marca">Morpho.ux · Code Fauna Studio</p>',
        "<h1>Curso de UI e UX grátis, do zero e sem programar</h1>",
        "<p>O Morpho.ux é um estúdio de design onde você aprende UX e UI resolvendo casos: "
        "investiga o que as pessoas precisam, organiza a informação, desenha wireframes, "
        "testa protótipos e confere a acessibilidade. Cada termo é explicado antes de ser usado, "
        "as missões são curtas e você pode parar e voltar quando quiser. "
        "É gratuito, open source e funciona em português e inglês.</p>",
        '<p lang="en">Free UI and UX course from scratch, no coding: a design studio where you '
        "learn by solving real-looking cases.</p>",
    ]
    for ato in modulos["atos"]:
        linhas.append(f"<h2>{e(pt(ato['nome']))}</h2>")
        linhas.append("<ul>")
        for m in (x for x in modulos["modulos"] if x["ato"] == ato["id"]):
            nome = f"Módulo {m['n']:02d} · {m['nome']}"
            if m["missoes"]:
                mid = m["missoes"][0]
                pag = PAGINAS[mid]
                linhas.append(
                    f'<li><a href="modulos/{pag["endereco"]}/">{e(nome)}: '
                    f'{e(pt(missoes[mid]["titulo"]))}</a> · {e(pt(m["competencia"]))}</li>')
            else:
                linhas.append(f"<li>{e(nome)} (em breve) · {e(pt(m['competencia']))}</li>")
        linhas.append("</ul>")
    linhas.append('<p><a href="ementa/">Ver a ementa completa dos 12 módulos</a></p>')
    linhas.append('<p><a class="seo-botao" href="#/inicio">Começar o curso</a></p>')
    linhas.append("</main>")
    return "\n".join(linhas)


def trocar(texto, nome, novo):
    padrao = re.compile(rf"(<!-- seo:{nome} -->\n)(?:.*?\n)?(<!-- /seo:{nome} -->)", re.S)
    if not padrao.search(texto):
        sys.exit(f"index.html: marcadores <!-- seo:{nome} --> não encontrados")
    return padrao.sub(lambda m: m.group(1) + novo + "\n" + m.group(2), texto)


def gerar_index(modulos, missoes):
    caminho = RAIZ / "index.html"
    texto = caminho.read_text(encoding="utf-8")
    texto = trocar(texto, "dados", bloco_cabeca(modulos, missoes))
    texto = trocar(texto, "texto", bloco_corpo(modulos, missoes))
    return {caminho: texto}


# ---------- páginas dos módulos ----------

def pagina(modulo, missao, pag, todos):
    url = f"{SITE}modulos/{pag['endereco']}/"
    resumo = pt(missao["resumo"])
    descricao = f"Exercício grátis de UX, do zero e sem programar: {resumo}"
    if len(descricao) > 158:
        descricao = descricao[:155].rsplit(" ", 1)[0].rstrip(",.;:") + "…"
    dados = [
        {
            "@context": "https://schema.org",
            "@type": "LearningResource",
            "name": pag["titulo"],
            "description": resumo,
            "url": url,
            "inLanguage": "pt-BR",
            "isAccessibleForFree": True,
            "educationalLevel": "Iniciante",
            "learningResourceType": "Exercício interativo",
            "timeRequired": minutos_iso(missao["duracao"]),
            "teaches": [pt(c["termo"]) for c in termos(missao)],
            "image": SITE + "img/og.png",
            "author": AUTOR,
            "provider": FORNECEDOR,
            "isPartOf": {"@type": "Course", "name": "Morpho.ux: curso de UI e UX grátis", "url": SITE},
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Curso de UI e UX grátis", "item": SITE},
                {"@type": "ListItem", "position": 2, "name": pag["h1"], "item": url},
            ],
        },
    ]
    cartoes = []
    for c in termos(missao):
        cartoes.append(
            '<div class="pag-termo">'
            f"<dt>{e(pt(c['termo']))}</dt>"
            f"<dd>{e(pt(c['simples']))}"
            + (f'<span class="pag-exemplo">No dia a dia: {e(pt(c["diaADia"]))}</span>' if c.get("diaADia") else "")
            + "</dd></div>")
    lista_etapas = "\n".join(f"<li>{e(t)}</li>" for t in etapas(missao))
    outros = "\n".join(
        f'<li><a href="../{p["endereco"]}/">{e(p["h1"])}</a></li>'
        for mid, p in PAGINAS.items() if mid != missao["id"] and mid in todos)
    jogar = f"../../#/missao/{missao['id']}"
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(pag['titulo'])} · Morpho.ux</title>
<meta name="description" content="{e(descricao)}">
<meta name="theme-color" content="#FAF9F5">
<link rel="icon" href="../../img/icone.svg" type="image/svg+xml">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Morpho.ux">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{e(pag['titulo'])}">
<meta property="og:description" content="{e(resumo)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Morpho, a borboleta azul mentora do curso, ao lado do título Curso de UI e UX grátis">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="../../fontes/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../css/estudio.css">
<link rel="stylesheet" href="../../css/paginas.css">
{jsonld(dados)}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="pag-topo">
<a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;</span><span aria-hidden="true"> Code Fauna</span></a>
<a class="pag-marca" href="../../"><img src="../../img/icone.svg" alt="" width="36" height="36"> Morpho.ux</a>
<a class="btn mini alt" href="{jogar}">Jogar este módulo</a>
</header>
<main id="conteudo" class="pag">
<nav class="pag-trilha" aria-label="Você está em"><a href="../../">Curso de UI e UX grátis</a> <span aria-hidden="true">›</span> Módulo {modulo['n']:02d} · {e(modulo['nome'])}</nav>
<h1>{e(pag['h1'])}</h1>
<p class="pag-lead">{e(resumo)}</p>
<p class="pag-meta">Módulo {modulo['n']:02d} de 12 · cerca de {missao['duracao']} minutos · grátis, sem cadastro e sem programar</p>
<p><a class="btn grande" href="{jogar}">Jogar este módulo</a></p>
<section aria-labelledby="t-aprende">
<h2 id="t-aprende">O que você aprende</h2>
<p>{e(pt(modulo['competencia']))}</p>
<p>Ao terminar, você consegue: {e(pt(modulo['dominio']).rstrip('.')[0].lower() + pt(modulo['dominio']).rstrip('.')[1:])}.</p>
</section>
<section aria-labelledby="t-termos">
<h2 id="t-termos">Os termos, explicados do zero</h2>
<p>Antes de qualquer pergunta, a missão apresenta cada termo com uma definição simples e um exemplo. São estes:</p>
<dl class="pag-termos">
{chr(10).join(cartoes)}
</dl>
</section>
<section aria-labelledby="t-etapas">
<h2 id="t-etapas">Como é a missão</h2>
<p>{e(pt(missao.get('pergunta') or missao['resumo']))}</p>
<ol class="pag-etapas">
{lista_etapas}
</ol>
<p>Depois das etapas, um caso novo mostra se você consegue usar o que aprendeu sozinho, e o que você produziu vai para o seu portfólio.</p>
</section>
<section class="pag-fim" aria-labelledby="t-comece">
<h2 id="t-comece">Pronto para tentar?</h2>
<p>Seu progresso fica salvo no seu navegador, então dá para parar e voltar de onde parou.</p>
<p><a class="btn grande" href="{jogar}">Jogar este módulo</a> <a class="btn alt" href="../../ementa/">Ver a ementa completa</a></p>
</section>
<section aria-labelledby="t-outros">
<h2 id="t-outros">Outros módulos que você já pode jogar</h2>
<ul>
{outros}
</ul>
</section>
</main>
<footer class="pag-rodape">
<p>Morpho.ux faz parte da <a href="https://yucavalcante.com/code-fauna/">Code Fauna</a>, jogos gratuitos e open source para aprender tecnologia.
Código sob AGPL-3.0, conteúdo sob CC BY-NC-SA 4.0. <a href="https://github.com/YUCAVALCANTE/morpho-ux">Código no GitHub</a>.</p>
<p><a href="https://yucavalcante.com/code-fauna/privacidade/">Privacidade</a> · <a href="https://yucavalcante.com/code-fauna/termos/">Termos de uso</a></p>
</footer>
</body>
</html>
"""


def gerar_paginas(modulos, missoes):
    saida = {}
    for m in modulos["modulos"]:
        for mid in m["missoes"]:
            pag = PAGINAS[mid]
            saida[RAIZ / "modulos" / pag["endereco"] / "index.html"] = pagina(m, missoes[mid], pag, missoes)
    return saida


# ---------- ementa ----------

def pagina_ementa(modulos, missoes):
    url = f"{SITE}ementa/"
    titulo = "Ementa do curso de UI e UX grátis · Morpho.ux"
    jogaveis = [m for m in modulos["modulos"] if m["missoes"]]
    total = sum(x["duracao"] for x in missoes.values())
    descricao = (f"Ementa completa do Morpho.ux, curso de UI e UX grátis e sem programar: {len(modulos['modulos'])} módulos, "
                 "da pesquisa com pessoas à arquitetura da informação, wireframe, protótipo e acessibilidade.")
    corpo = []
    for ato in modulos["atos"]:
        corpo.append(f"<h2>{e(pt(ato['nome']))}</h2>")
        for m in (x for x in modulos["modulos"] if x["ato"] == ato["id"]):
            linhas = [f'<section class="ementa-modulo" aria-labelledby="mod{m["n"]}">',
                      f'<h3 id="mod{m["n"]}">Módulo {m["n"]:02d} · {e(m["nome"])}</h3>',
                      f"<p>{e(pt(m['competencia']))}</p>",
                      f"<p><strong>Ao terminar, você consegue:</strong> {e(pt(m['dominio']))}</p>"]
            if m["missoes"]:
                for mid in m["missoes"]:
                    pag = PAGINAS[mid]
                    linhas.append(f"<p><strong>Missão:</strong> {e(pt(missoes[mid]['titulo']))} (cerca de {missoes[mid]['duracao']} min). "
                                  f'<a href="../modulos/{pag["endereco"]}/">Ler sobre o módulo</a> · <a href="../#/missao/{mid}">Jogar</a></p>')
            else:
                linhas.append(f"<p><strong>Em breve:</strong> {e(pt(m['missao']))}</p>" if m.get("missao")
                              else "<p><strong>Em breve:</strong> a missão deste módulo ainda está sendo criada.</p>")
            linhas.append("</section>")
            corpo.append("\n".join(linhas))
    dados = {
        "@context": "https://schema.org", "@type": "Course", "name": "Morpho.ux: curso de UI e UX grátis",
        "description": descricao, "url": url, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True,
        "educationalLevel": "Iniciante", "provider": FORNECEDOR,
        "syllabusSections": [{"@type": "Syllabus", "name": f"Módulo {m['n']:02d} · {m['nome']}", "description": pt(m["competencia"])}
                             for m in modulos["modulos"]],
    }
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<meta name="theme-color" content="#FAF9F5">
<link rel="icon" href="../img/icone.svg" type="image/svg+xml">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Morpho.ux">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="../fontes/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/estudio.css">
<link rel="stylesheet" href="../css/paginas.css">
{jsonld(dados)}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="pag-topo">
<a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna"><span aria-hidden="true">&lt;</span><span aria-hidden="true"> Code Fauna</span></a>
<a class="pag-marca" href="../"><img src="../img/icone.svg" alt="" width="36" height="36"> Morpho.ux</a>
<a class="btn mini alt" href="../#/inicio">Jogar</a>
</header>
<main id="conteudo" class="pag">
<nav class="pag-trilha" aria-label="Você está em"><a href="../">Curso de UI e UX grátis</a> <span aria-hidden="true">›</span> Ementa</nav>
<h1>Ementa do curso de UI e UX grátis</h1>
<p class="pag-lead">O Morpho.ux é um estúdio de design onde você aprende UX e UI resolvendo casos: investiga o que as pessoas precisam, organiza a informação, desenha wireframes, testa protótipos e confere a acessibilidade. Cada termo é explicado antes de ser usado.</p>
<p class="pag-meta">{len(modulos['modulos'])} módulos · {len(jogaveis)} já jogáveis (cerca de {total} minutos) · grátis, sem cadastro e sem programar · português e inglês</p>
<p><strong>Para quem é:</strong> quem quer começar em design de produtos digitais, sem precisar saber programar ou usar ferramentas de design.</p>
<p><a class="btn grande" href="../#/inicio">Começar o curso</a></p>
{chr(10).join(corpo)}
<p><a class="btn grande" href="../#/inicio">Começar o curso</a></p>
</main>
<footer class="pag-rodape">
<p>Morpho.ux faz parte da <a href="https://yucavalcante.com/code-fauna/">Code Fauna</a>, jogos gratuitos e open source para aprender tecnologia.
Código sob AGPL-3.0, conteúdo sob CC BY-NC-SA 4.0. <a href="https://github.com/YUCAVALCANTE/morpho-ux">Código no GitHub</a>.</p>
<p><a href="https://yucavalcante.com/code-fauna/privacidade/">Privacidade</a> · <a href="https://yucavalcante.com/code-fauna/termos/">Termos de uso</a></p>
</footer>
</body>
</html>
"""


def tudo():
    modulos, missoes = carregar()
    arquivos = gerar_index(modulos, missoes)
    arquivos.update(gerar_paginas(modulos, missoes))
    arquivos[RAIZ / "ementa" / "index.html"] = pagina_ementa(modulos, missoes)
    return arquivos


def urls():
    """Endereços públicos para o sitemap do site."""
    modulos, missoes = carregar()
    return [SITE, f"{SITE}ementa/"] + [f"{SITE}modulos/{PAGINAS[mid]['endereco']}/" for mid in missoes]


if __name__ == "__main__":
    if "--urls" in sys.argv:
        print("\n".join(urls()))
        sys.exit(0)
    conferir = "--conferir" in sys.argv
    diferentes = []
    for caminho, texto in tudo().items():
        atual = caminho.read_text(encoding="utf-8") if caminho.exists() else None
        if atual == texto:
            continue
        diferentes.append(caminho.relative_to(RAIZ))
        if not conferir:
            caminho.parent.mkdir(parents=True, exist_ok=True)
            caminho.write_text(texto, encoding="utf-8")
    if conferir and diferentes:
        sys.exit("Páginas de busca desatualizadas (rode python3 ferramentas/gerar_seo.py): "
                 + ", ".join(map(str, diferentes)))
    print("Páginas de busca " + ("em dia." if conferir else f"geradas ({len(diferentes)} alteradas)."))
