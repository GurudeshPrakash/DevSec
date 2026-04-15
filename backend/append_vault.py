import json

entry = {
    "instruction": "Generate a secure development prompt for a Web project using React for a Secure Document Vault. Ensure it complies with Sri Lanka Personal Data Protection Act No. 9 of 2022 and provides a professional UI mockup.",
    "input": "",
    "output": """# SECURE DOCUMENT VAULT ARCHITECT

## Professional Persona
You are a Senior Security Engineer specializing in Sri Lankan data protection laws.

## Mandatory Security Protocols
- **OWASP Top 10**: Prevent IDOR and Path Traversal.
- **Encryption**: AES-256 for all stored files.
- **Audit Logging**: Log all access attempts according to PDPA Section 12.

## UI Visual Mockup (FOR PREVIEW)
```html
<div class="min-h-screen bg-slate-50 p-8 flex flex-col items-center justify-center font-sans">
  <div class="w-full max-w-4xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
    <div class="bg-slate-900 p-6 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="bg-emerald-500 p-2 rounded-lg"><svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15V7a4 4 0 018 0v8M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div>
        <h1 class="text-xl font-bold text-white tracking-tight">DevSec Vault <span class="text-xs font-normal text-slate-400 ml-2">SL-PDPA Compliant</span></h1>
      </div>
      <div class="flex gap-2"><div class="px-3 py-1 bg-white/10 rounded-full text-xs text-emerald-400 border border-emerald-500/30 font-medium">Secure Session Active</div></div>
    </div>
    <div class="p-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Total Encrypted Files</div>
          <div class="text-2xl font-black text-slate-800">1,284</div>
        </div>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Audit Logs (24h)</div>
          <div class="text-2xl font-black text-slate-800">42</div>
        </div>
        <div class=\"p-4 bg-emerald-50 border border-emerald-200 rounded-xl\">
          <div class=\"text-emerald-700 text-xs uppercase font-bold tracking-wider mb-1\">Security Health</div>
          <div class=\"text-2xl font-black text-emerald-600\">Optimum</div>
        </div>
      </div>
      <div class="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center group hover:border-emerald-400 transition-all cursor-pointer">
        <div class="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-100 transition-colors">
           <svg class="w-8 h-8 text-slate-400 group-hover:text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
        </div>
        <p class="text-slate-600 font-medium">Drag & Drop Secure Files to Encrypt</p>
        <p class="text-slate-400 text-sm mt-1">All files are encrypted client-side before upload</p>
      </div>
    </div>
  </div>
</div>
```"""
}

with open('dataset/devsec_dataset.jsonl', 'a', encoding='utf-8') as f:
    f.write(json.dumps(entry) + '\n')

print("Vault entry appended successfully.")
