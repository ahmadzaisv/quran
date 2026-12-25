import http.server,sys,functools,os,re
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        r=s.headers.get('Range');p=s.translate_path(s.path)
        if not r or not os.path.isfile(p):return super().do_GET()
        n=os.path.getsize(p);a,z=re.match(r'bytes=(\d+)-(\d*)',r).groups();a=int(a);z=min(int(z) if z else n-1,n-1)
        s.send_response(206);s.send_header('Content-Type',s.guess_type(p));s.send_header('Accept-Ranges','bytes');s.send_header('Content-Range',f'bytes {a}-{z}/{n}');s.send_header('Content-Length',str(z-a+1));s.end_headers()
        with open(p,'rb') as f:
            f.seek(a)
            try:s.wfile.write(f.read(z-a+1))
            except Exception:pass
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),functools.partial(H,directory=sys.argv[1])).serve_forever()
