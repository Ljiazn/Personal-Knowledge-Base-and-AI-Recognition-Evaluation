"""Run with Python in the code-lab image. Emit anonymous, reproducible CSV."""
import csv
import sys
from engine import execute


def program(language, start, stop):
    if language == 'python':
        return (f'def f(n):\n t=0\n for i in range(1,n):\n'
                f'  for j in range({start},{stop}):\n   t+=1\n return t')
    signature, var = {
        'java': ('static int f(int n)', 'int'),
        'c': ('int f(int n)', 'int'),
        'javascript': ('function f(n)', 'let')
    }[language]
    return (f'{signature}{{{var} t=0;for({var} i=1;i<n;i++){{'
            f'for({var} j={start};j<{stop};j++){{t+=1;}}}}return t;}}')


def main():
    writer = csv.writer(sys.stdout, lineterminator='\n')
    writer.writerow(['language','family','n','expected','measured','predicted','degree','matched_probes','skipped'])
    for name, start, stop, target, degree in [
        ('falling','i+1','n+1',lambda n:n*(n-1)//2,2),
        ('constant','1','5',lambda n:4*(n-1),1),
        ('rising','1','i+1',lambda n:n*(n-1)//2,2),
        ('moving','i','i+3',lambda n:3*(n-1),1),
        ('square','0','n',lambda n:n*(n-1),2),
    ]:
        for language in ['java','python','c','javascript']:
            code=program(language,start,stop)
            for n in (1,2,3,4,5,7,8,9,12,15):
                result=execute(dict(source=code,language=language,entry='f',arguments=[n]))
                a=result['analysis']
                assert result['status']=='completed' and a['status']=='derived', (language,name,n,a)
                idx=max(i for i,r in enumerate(a['records']) if r['kind']=='loop')
                r=a['records'][idx]
                assert target(n)==result['result']==r['predicted']==r['measured']
                assert r['degree']==degree
                if language!='python':
                    assert a['records'][idx+1]['measured']==target(n)+n-1
                matches=[p for p in a['checks'] if p['status']=='matched']
                for p in matches:
                    assert p['counts'][idx]==target(p['n'])
                writer.writerow([language,name,n,target(n),r['measured'],r['predicted'],degree,len(matches),len(a['checks'])-len(matches)])


if __name__=='__main__':
    main()
