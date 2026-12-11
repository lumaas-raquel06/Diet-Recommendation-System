import json,io,zlib,re
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
pages=json.loads(Path('docs/documentation-content.json').read_text())
fonts=[]
for path in ['C:/Windows/Fonts/times.ttf','C:/Windows/Fonts/timesbd.ttf']:
 f=TTFont(path);options=subset.Options();sub=subset.Subsetter(options=options);sub.populate(unicodes=range(32,127));sub.subset(f)
 buffer=io.BytesIO();f.save(buffer);units=f['head'].unitsPerEm;cmap=f.getBestCmap();widths={chr(n):f['hmtx'][cmap[n]][0]*1000/units for n in range(32,127)}
 fonts.append((f,buffer.getvalue(),widths))
def measure(t,font=0):return sum(fonts[font][2].get(c,500) for c in t)*.012
def wrap(text,width,font=0):
 lines=[];cur=''
 for word in text.split(' '):
  candidate=cur+' '+word if cur else word
  if measure(candidate,font)<=width:cur=candidate;continue
  if cur:lines.append(cur);cur=''
  while measure(word,font)>width:
   n=1
   while n<len(word) and measure(word[:n+1],font)<=width:n+=1
   lines.append(word[:n]);word=word[n:]
  cur=word
 lines.append(cur);return lines

def esc(t):return t.replace('\\','\\\\').replace('(','\\(').replace(')','\\)')
streams=[]
for pi,blocks in enumerate(pages):
 y=770;cmd=[]
 def draw(t,x,y,bold=False,wordspace=0):
  cmd.append(f'BT /F{2 if bold else 1} 12 Tf 0 0 0 rg {wordspace:.3f} Tw 1 0 0 1 {x:.2f} {y:.2f} Tm ({esc(t)}) Tj ET')
 for kind,text in blocks:
  if kind=='Table':
   widths=[135,316] if len(text[0])==2 else [90,200,161]
   for ri,row in enumerate(text):
    wrapped=[wrap(t,w-10,1 if ri==0 else 0) for t,w in zip(row,widths)];h=max(map(len,wrapped))*13+8
    x=72
    for ci,(cell,w) in enumerate(zip(wrapped,widths)):
     cmd.append(f'0 0 0 RG .4 w {x:.2f} {y-h+3:.2f} {w} {h} re S')
     for li,line in enumerate(cell):draw(line,x+5,y-li*13-8,ri==0)
     x+=w
    y-=h
   y-=9;continue
  bold=kind in ['Title','H1','H2'];size=12
  if kind in ['Title','H1','H2']:y-=4
  for part in text.split('\n'):
   lines=wrap(part,451,1 if bold else 0)
   for li,line in enumerate(lines):
    x=72+(451-measure(line,1 if bold else 0))/2 if kind=='Title' else 72
    ws=0
    if kind in ['P','Small'] and li<len(lines)-1 and line.count(' '):ws=(451-measure(line))/line.count(' ')
    draw(line,x,y,bold,ws);y-=13 if kind=='Code' else 13.8
  y-=5
 print('Page',pi+1,'lowest text position',round(y,1))
 assert y>=62,(pi+1,y)
 draw(str(pi+1),294,36)
 streams.append('\n'.join(cmd).encode('ascii'))
objects=[]
def add(v):objects.append(v);return len(objects)
catalog=add(b'');pagesobj=add(b'');fontids=[]
for idx,(font,raw,widths) in enumerate(fonts):
 compressed=zlib.compress(raw);fileid=add(f'<< /Length {len(compressed)} /Length1 {len(raw)} /Filter /FlateDecode >>\nstream\n'.encode()+compressed+b'\nendstream')
 units=font['head'].unitsPerEm;scale=lambda n:round(n*1000/units)
 bbox=' '.join(str(scale(getattr(font['head'],name))) for name in ['xMin','yMin','xMax','yMax'])
 name='AcademicTimesNewRoman'+('Bold' if idx else '')
 descriptor=add(f'<< /Type /FontDescriptor /FontName /{name} /Flags 34 /FontBBox [{bbox}] /ItalicAngle 0 /Ascent {scale(font["hhea"].ascent)} /Descent {scale(font["hhea"].descent)} /CapHeight {scale(getattr(font["OS/2"],"sCapHeight",font["hhea"].ascent))} /StemV {110 if idx else 80} /FontFile2 {fileid} 0 R >>'.encode())
 fontid=add(f'<< /Type /Font /Subtype /TrueType /BaseFont /{name} /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 126 /Widths [{" ".join(str(round(widths[chr(n)])) for n in range(32,127))}] /FontDescriptor {descriptor} 0 R >>'.encode());fontids.append(fontid)
pageids=[]
for stream in streams:
 compressed=zlib.compress(stream);sid=add(f'<< /Length {len(compressed)} /Filter /FlateDecode >>\nstream\n'.encode()+compressed+b'\nendstream')
 pageids.append(add(f'<< /Type /Page /Parent {pagesobj} 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 {fontids[0]} 0 R /F2 {fontids[1]} 0 R >> >> /Contents {sid} 0 R >>'.encode()))
objects[catalog-1]=f'<< /Type /Catalog /Pages {pagesobj} 0 R >>'.encode();objects[pagesobj-1]=f'<< /Type /Pages /Count {len(pageids)} /Kids [{" ".join(f"{n} 0 R" for n in pageids)}] >>'.encode()
out=bytearray(b'%PDF-1.4\n');offsets=[0]
for n,obj in enumerate(objects,1):offsets.append(len(out));out.extend(f'{n} 0 obj\n'.encode()+obj+b'\nendobj\n')
xref=len(out);out.extend(f'xref\n0 {len(objects)+1}\n0000000000 65535 f \n'.encode())
for offset in offsets[1:]:out.extend(f'{offset:010d} 00000 n \n'.encode())
out.extend(f'trailer\n<< /Size {len(objects)+1} /Root {catalog} 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode());Path('docs/Project_Documentation_Organized.pdf').write_bytes(out)
print('Exported 5 pages with embedded Times New Roman, 12-point type.')
