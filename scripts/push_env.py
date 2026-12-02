import subprocess

skip = {'VERCEL_OIDC_TOKEN'}
envs = ['production', 'preview', 'development']

keys_pushed = []
with open('.env.local', 'r', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        k, v = line.split('=', 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k in skip or not v:
            continue
        for env in envs:
            res = subprocess.run(
                ['vercel', 'env', 'add', k, env, '--force'],
                input=v,
                text=True,
                capture_output=True,
                shell=True
            )
            if res.returncode != 0:
                print(f'FAILED {k} ({env}): {res.stderr.strip()}')
        keys_pushed.append(k)

print('Pushed keys:', ', '.join(keys_pushed))
