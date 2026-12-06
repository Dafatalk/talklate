// Claude Sonnet por Google Vertex AI. Usa las credenciales de Google (gcloud auth application-default
// login o GOOGLE_APPLICATION_CREDENTIALS) y necesita ANTHROPIC_VERTEX_PROJECT_ID.
const { armarPrompt, leerRespuesta, paraPrompt } = require('./prompt');

// El SDK se carga al primer uso para que las pruebas puedan pasar un cliente falso.
function crearClienteVertex({ proyecto, region }) {
  const { AnthropicVertex } = require('@anthropic-ai/vertex-sdk');
  return new AnthropicVertex({ projectId: proyecto, region });
}

function crearMotorVertex({
  proyecto,
  region = 'global',
  modelo = 'claude-sonnet-4-6',
  maxTokens = 1024,
  timeoutMs = 30000, // el SDK por defecto espera varios minutos
  cliente, // para pruebas
  crearCliente = crearClienteVertex,
} = {}) {
  const obtenerCliente = () => {
    if (cliente) return cliente;
    if (!proyecto) return null;
    cliente = crearCliente({ proyecto, region });
    return cliente;
  };
  return {
    nombre: 'claude', // mismo nombre que claude.js: es el mismo modelo por otro camino
    etiqueta: () => `vertex:${modelo}`,
    disponible: () => !!(cliente || proyecto),
    soportaPar: (origen, destino) => origen !== destino,
    async traducir(entrada) {
      const c = obtenerCliente();
      if (!c) throw new Error('Vertex no esta configurado (falta ANTHROPIC_VERTEX_PROJECT_ID)');
      // Sin reintentos: si falla, aplicacion/traduccion.js pasa al siguiente motor
      const respuesta = await c.messages.create({
        model: modelo,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: armarPrompt(paraPrompt(entrada)) }],
      }, { timeout: timeoutMs, maxRetries: 0 });
      return leerRespuesta((respuesta.content || []).map((b) => b.text || '').join(''), entrada.tonos);
    },
  };
}

module.exports = { crearMotorVertex };
