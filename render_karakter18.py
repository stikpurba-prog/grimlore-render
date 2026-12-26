import subprocess,sys,os
subprocess.check_call([sys.executable,'-m','pip','install','playwright==1.55.0'])
subprocess.check_call([sys.executable,'-m','playwright','install','chromium'])
exec(open('karakter18.py').read())
