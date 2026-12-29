// Cada tipo de etapa exporta etapa(ctx, def). Para criar um tipo novo, acrescente aqui
// e use o campo "tipo" da etapa no JSON da missão (veja docs/modelo-de-missao.md).
import * as classificar from './classificar.js';
import * as telas from './telas.js';
import * as evidencia from './evidencia.js';
import * as contraste from './contraste.js';
import * as sinais from './sinais.js';
import * as foco from './foco.js';
import * as arvore from './arvore.js';
import * as estrutura from './estrutura.js';
import * as wireframe from './wireframe.js';
import * as conceitos from './conceitos.js';
import * as ordenar from './ordenar.js';
import * as estados from './estados.js';
import * as fluxo from './fluxo.js';
import * as metricas from './metricas.js';
import * as rubrica from './rubrica.js';

export const TIPOS = { classificar, telas, evidencia, contraste, sinais, foco, arvore, estrutura, wireframe, conceitos, ordenar, estados, fluxo, metricas, rubrica };
