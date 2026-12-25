"""Optional raw-data refresh. Run from the project root after downloading these files.
https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.csv?altitude%5B(58):3:(67)%5D%5B(-28):3:(-2)%5D -> /tmp/nac-depth.csv
https://www.ncei.noaa.gov/data/oceans/woa/WOA23/DATA/temperature/csv/decav/1.00/woa23_decav_t10an01.csv.gz -> /tmp/nac-t.gz
https://www.ncei.noaa.gov/data/oceans/woa/WOA23/DATA/salinity/csv/decav/1.00/woa23_decav_s10an01.csv.gz -> /tmp/nac-s.gz
"""
import csv,gzip,json,base64,array,pathlib
a=list(csv.reader(open('/tmp/nac-depth.csv')))[2:]
data=array.array('h',[-int(r[2]) for r in a])
assert len(a)==521*181
fields={}
for f in ['t','s']:
 with gzip.open('/tmp/nac-'+f+'.gz','rt') as src:
  next(src);z=list(map(int,next(src).split(':')[-1].split(',')))
  for row in csv.reader(src):
   y,x=map(float,row[:2])
   if 58<y<67 and -28<x<-2 and row[2].strip():
    fields.setdefault((x,y),{})[f]=[float(n) if n.strip() else None for n in row[2:]]
out='const depths=new Int16Array(Uint8Array.from(atob("'+base64.b64encode(data).decode()+'"),x=>x.charCodeAt(0)).buffer);\n'
fields=[[x,y,v['t'],v['s']] for (x,y),v in fields.items() if len(v)==2]
pathlib.Path('engine/ocean.js').write_text(out+'const levels='+json.dumps(z)+',profiles='+json.dumps(fields)+';\n')
print(len(fields),z[-1])
