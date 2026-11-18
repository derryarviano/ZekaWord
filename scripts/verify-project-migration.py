"""Read-only, link-aware SHA-256 comparison; never deletes or follows reparse directories."""
import argparse, hashlib, json, os, stat, time
from concurrent.futures import ThreadPoolExecutor

def extended(path):
    return '\\\\?\\' + os.path.abspath(path) if not path.startswith('\\\\?\\') else path

def inventory(root):
    root=extended(root); result={}; stack=[root]
    while stack:
        folder=stack.pop()
        with os.scandir(folder) as entries:
            for entry in entries:
                info=entry.stat(follow_symlinks=False)
                relative=os.path.relpath(entry.path,root)
                if info.st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT:
                    result[relative]=('link',os.path.normcase(os.readlink(entry.path)))
                elif entry.is_dir(follow_symlinks=False):
                    result[relative]=('directory',); stack.append(entry.path)
                else:result[relative]=('file',info.st_size,info.st_mtime_ns)
    return result

def checksum(path):
    digest=hashlib.sha256()
    with open(extended(path),'rb') as stream:
        for block in iter(lambda:stream.read(4*1024*1024),b''):digest.update(block)
    return digest.hexdigest()

def main():
    parser=argparse.ArgumentParser();parser.add_argument('source');parser.add_argument('destination');parser.add_argument('--report',required=True)
    args=parser.parse_args(); started=time.time()
    source=inventory(args.source); destination=inventory(args.destination)
    if source.keys()!=destination.keys():
        raise RuntimeError('Entry sets differ: missing='+str(len(source.keys()-destination.keys()))+', extra='+str(len(destination.keys()-source.keys())))
    records=[]; total=0; files=0; links=0; pending=[]
    for name,expected in source.items():
        actual=destination[name]
        if expected[0]!=actual[0] or expected[:2]!=actual[:2]:raise RuntimeError('Type/size/link mismatch: '+name)
        if expected[0]=='link':links+=1
        if expected[0]!='file':continue
        pending.append((name,expected[1]))
    print(json.dumps({'phase':'hash-start','files':len(pending),'workers':24}),flush=True)
    def compare(item):
        name,size=item
        left=checksum(os.path.join(args.source,name));right=checksum(os.path.join(args.destination,name))
        if left!=right:raise RuntimeError('SHA-256 mismatch: '+name)
        return {'path':name,'bytes':size,'sha256':left}
    # Only read operations run concurrently; bound queued work and keep cutover sequential.
    with ThreadPoolExecutor(max_workers=24) as executor:
        for offset in range(0,len(pending),128):
            for record in executor.map(compare,pending[offset:offset+128]):
                records.append(record);total+=record['bytes'];files+=1
                if files%2000==0:print(json.dumps({'phase':'hash-verify','files':files,'GiB':round(total/1024**3,2)}),flush=True)
    after=inventory(args.source)
    if source!=after:raise RuntimeError('Source changed during verification; leave original intact and retry')
    report={'verified':True,'source':os.path.abspath(args.source),'destination':os.path.abspath(args.destination),'files':files,'links':links,'bytes':total,'seconds':round(time.time()-started,1),'records':records}
    with open(args.report,'w',encoding='utf-8') as stream:json.dump(report,stream)
    print(json.dumps({k:v for k,v in report.items() if k!='records'}),flush=True)

if __name__=='__main__':main()
