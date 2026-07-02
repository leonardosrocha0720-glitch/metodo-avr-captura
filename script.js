const SUPABASE_URL = 'https://bndxnuegxpuwsnsmbbbf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_aj5_PRSFN0PIZ_Z_u6WFEA_FuzB-28Y';

// ── MÁSCARA DE TELEFONE ──────────────────────────────────────────────────────

function applyPhoneMask(input) {
  let v = input.value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 6) {
    v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  } else if (v.length > 2) {
    v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  } else if (v.length > 0) {
    v = `(${v}`;
  }
  input.value = v;
}

// ── VALIDAÇÃO ────────────────────────────────────────────────────────────────

function getDigits(str) {
  return str.replace(/\D/g, '');
}

function validate(nome, telefone) {
  if (!nome || nome.trim().length < 2) {
    return 'Por favor, insira seu nome (mínimo 2 caracteres).';
  }
  if (getDigits(telefone).length !== 11) {
    return 'Insira um telefone válido com DDD: (00) 00000-0000.';
  }
  return null;
}

// ── ENVIO SUPABASE ───────────────────────────────────────────────────────────

async function sendToSupabase(nome, telefone) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_PUBLISHABLE_KEY,
      'Authorization': `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({ nome: nome.trim(), telefone: getDigits(telefone) }),
  });

  if (!res.ok) {
    throw new Error(`Supabase error: ${res.status}`);
  }
}

// ── INICIALIZAÇÃO ────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const form      = document.getElementById('lead-form');
  const nomeInput = document.getElementById('nome');
  const telInput  = document.getElementById('telefone');
  const btn       = document.getElementById('btn-submit');
  const errorMsg  = document.getElementById('error-msg');

  if (!form) return; // script carregado na obrigado.html — sai silenciosamente

  telInput.addEventListener('input', () => applyPhoneMask(telInput));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome     = nomeInput.value;
    const telefone = telInput.value;

    // Limpa erro anterior
    errorMsg.textContent = '';
    errorMsg.classList.remove('visible');

    const validationError = validate(nome, telefone);
    if (validationError) {
      errorMsg.textContent = validationError;
      errorMsg.classList.add('visible');
      return;
    }

    btn.disabled    = true;
    btn.textContent = 'Enviando...';

    try {
      await sendToSupabase(nome, telefone);
      window.location.href = '/obrigado';
    } catch (err) {
      console.error(err);
      errorMsg.textContent = 'Ocorreu um erro ao salvar seus dados. Tente novamente.';
      errorMsg.classList.add('visible');
      btn.disabled    = false;
      btn.textContent = 'QUERO CRIAR MINHA PRIMEIRA MODELO →';
    }
  });
});
