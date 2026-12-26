import type { Recipe } from '../types.ts';

/**
 * SiliconFlow — Chinese AI model provider with OpenAI-compatible API.
 *
 * Supports embedding, chat, and multimodal models via a single endpoint at
 * https://api.siliconflow.cn/v1.
 *
 * Embeddings: Qwen/Qwen3-Embedding-8B at 4096 dims (Matryoshka-compatible:
 * 64, 128, 256, 512, 768, 1024, 2048, 4096). Also supports BAAI/bge-m3,
 * BAAI/bge-large-zh-v1.5, etc.
 *
 * Chat: Qwen3 series, DeepSeek-V3, GLM-4, etc.
 *
 * Usage:
 *   export SILICONFLOW_API_KEY=sk-...
 *   gbrain config set embedding_model siliconflow:Qwen/Qwen3-Embedding-8B
 *   gbrain config set embedding_dimensions 4096
 */
export const siliconflow: Recipe = {
  id: 'siliconflow',
  name: 'SiliconFlow',
  tier: 'openai-compat',
  implementation: 'openai-compatible',
  base_url_default: 'https://api.siliconflow.cn/v1',
  auth_env: {
    required: ['SILICONFLOW_API_KEY'],
    optional: ['SILICONFLOW_BASE_URL'],
    setup_url: 'https://cloud.siliconflow.cn',
  },
  touchpoints: {
    embedding: {
      models: [
        'Qwen/Qwen3-Embedding-8B',
        'BAAI/bge-m3',
        'BAAI/bge-large-zh-v1.5',
      ],
      default_dims: 4096,
      dims_options: [64, 128, 256, 512, 768, 1024, 2048, 4096],
      supports_multimodal: true,
      multimodal_models: ['Qwen/Qwen3-VL-Embedding-8B'],
      cost_per_1m_tokens_usd: 0.0, // SiliconFlow embedding is currently free
      price_last_verified: '2026-05-31',
      max_batch_tokens: 300_000,
      // LOCAL PATCH (2026-12-27): SiliconFlow returns data[].index modulo 8 when a
      // request carries more than 8 inputs (n=10 → indices 0..7,0,1), which gbrain
      // rejects as "duplicate data[].index". Vectors are still in order; capping the
      // batch at 8 avoids the malformed indices entirely.
      max_batch_items: 8,
    },
    chat: {
      models: [
        'Qwen/Qwen3-235B-A22B',
        'Qwen/Qwen3-30B-A3B',
        'Qwen/Qwen3-8B',
        'deepseek-ai/DeepSeek-V3',
        'THUDM/glm-4-9b-chat',
      ],
      supports_tools: true,
      // LOCAL PATCH (2026-12-27, hermes): upstream ships `false`; user chose to
      // run the minion subagent loop on SiliconFlow (our main-model provider).
      // Risk: replay/crash tool_call_id stability is unverified on this provider.
      // Restore with the patch file in ~/memory-system/scripts/patches/.
      supports_subagent_loop: true,
      // LOCAL PATCH (2026-12-27): measured 2026-12-27 — repeated prefix returns
      // prompt_cache_hit_tokens 1536/1713 (≈90%) and prompt_tokens_details.cached_tokens,
      // so prefix caching IS served on chat/completions (upstream shipped false).
      supports_prompt_cache: true,
      max_context_tokens: 128000,
      price_last_verified: '2026-05-31',
    },
  },
  setup_hint:
    'Get an API key at https://cloud.siliconflow.cn, then `export SILICONFLOW_API_KEY=...` and use `siliconflow:<model>`. Optional override: SILICONFLOW_BASE_URL (proxy).',
};
