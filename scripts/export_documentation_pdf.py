import json,textwrap
from pathlib import Path
pages=json.loads(Path('docs/documentation-content.json').read_text())
# Standalone PDF export with standard fonts; the editable source remains DOCX.
streams=[]
def esc(s):return s.replace('\\','\\\\').replace('(','\\(').replace(')','\\)')
for index,blocks in enumerate(pages):
 y=801;cmd=[]
 def line(text,font='F1',size=10,color='0.12 0.17 0.13'):
  global y
  cmd.append(f'BT /{font} {size} Tf {color} rg 1 0 0 1 50 {y:.1f} Tm ({esc(text)}) Tj ET');y-=size*1.22
 for kind,text in blocks:
  if kind=='Table':
   for ri,row in enumerate(text):
    widths=([24,32,28] if row[0]=='Member' or index==4 else [32,43,8]);wrapped=[textwrap.wrap(t,width=w,break_long_words=True,break_on_hyphens=False) or [''] for t,w in zip(row,widths)];n=max(map(len,wrapped));height=n*10+8
    if ri==0:cmd.append(f'0.90 0.94 0.91 rg 50 {y-height+4:.1f} 495 {height:.1f} re f')
    for col,x in enumerate([54,192,380] if index==4 else [54,238,491]):
     for k,t in enumerate(wrapped[col]):cmd.append(f'BT /F1 8 Tf 0.12 0.17 0.13 rg 1 0 0 1 {x} {y-k*10-3:.1f} Tm ({esc(t)}) Tj ET')
    y-=height
   y-=10;continue
  font='F1';size=10;wrap=96
  if kind in ['H1','Title']:font='F2';size=16 if kind=='H1' else 18;wrap=52;y-=8
  elif kind=='H2':font='F2';size=11;wrap=85;y-=7
  elif kind=='Small':size=8.4;wrap=114
  elif kind=='Code':font='F3';size=8;wrap=101;y-=3
  color='0.09 0.29 0.14' if kind in ['H1','H2','Title'] else '0.12 0.17 0.13'
  for part in text.split('\n'):
   for t in textwrap.wrap(part,width=wrap,replace_whitespace=False,drop_whitespace=True,break_long_words=True,break_on_hyphens=False) or ['']:line(t,font,size,color)
  y-=7
 assert y>43,(index+1,y)
 cmd.append(f'BT /F1 8 Tf 0.35 0.42 0.36 rg 1 0 0 1 170 27 Tm (IT 405 | Diet Recommendation System | Page {index+1}) Tj ET')
 streams.append('\n'.join(cmd).encode('ascii'))
 print('Page',index+1,'remaining vertical space:',round(y,1))
objects=[b'<< /Type /Catalog /Pages 2 0 R >>',b'',b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',b'<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>']
pageids=[]
for stream in streams:
 pageid=len(objects)+1;streamid=pageid+1;pageids.append(pageid)
 objects.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents {streamid} 0 R >>'.encode())
 objects.append(f'<< /Length {len(stream)} >>\nstream\n'.encode()+stream+b'\nendstream')
objects[1]=('<< /Type /Pages /Count '+str(len(pageids))+' /Kids ['+' '.join(f'{n} 0 R' for n in pageids)+'] >>').encode()
out=bytearray(b'%PDF-1.4\n');offsets=[0]
for n,obj in enumerate(objects,1):offsets.append(len(out));out.extend(f'{n} 0 obj\n'.encode()+obj+b'\nendobj\n')
xref=len(out);out.extend(f'xref\n0 {len(objects)+1}\n0000000000 65535 f \n'.encode())
for offset in offsets[1:]:out.extend(f'{offset:010d} 00000 n \n'.encode())
out.extend(f'trailer\n<< /Size {len(objects)+1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode())
Path('docs/Project_Documentation.pdf').write_bytes(out)
print('PDF exported:',len(pageids),'pages')
