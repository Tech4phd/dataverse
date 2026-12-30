from pathlib import Path
from zipfile import ZipFile
import re
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
root=Path(__file__).resolve().parents[1]/'dataverse/templates'
files=sorted(root.glob('*.xlsx'))
assert len(files)==19
with ZipFile(root/'clinical-templates.zip') as bundle:
    assert bundle.testzip() is None
    assert sorted(bundle.namelist())==sorted(p.name for p in files)
    for p in files:
        assert bundle.read(p.name)==p.read_bytes()
        with ZipFile(p) as z: assert z.testzip() is None
        w=load_workbook(p); e=w['Entry']; f=w['Form Entry']; c=w['Copy Row']
        assert w.sheetnames==['Entry','Instructions','Options','Form Entry','Copy Row']
        assert w['Options'].sheet_state=='visible'
        assert e.max_row==1 and c.max_row==2
        assert [x.value for x in e[1]]==[x.value for x in c[1]]
        assert len(e.data_validations.dataValidation)==len(f.data_validations.dataValidation)==e.max_column
        forms={str(d.sqref):d for d in f.data_validations.dataValidation}
        for i,d in enumerate(e.data_validations.dataValidation,1):
            col=get_column_letter(i)
            assert str(d.sqref)==f'{col}2:{col}1048576'
            assert len(d.formula1 or '')<=255 and len(d.formula2 or '')<=255
            formula=c.cell(2,i).value
            m=re.fullmatch(r'=IF\(ISBLANK\(\'Form Entry\'!B(\d+)\),"",\'Form Entry\'!B\1\)',formula)
            assert m,(p.name,formula)
            r=int(m[1]); assert f.cell(r,2).value is None
            style=e.column_dimensions[col].number_format
            assert f.cell(r,2).number_format==style==c.cell(2,i).number_format
            assert f'B{r}' in forms and forms[f'B{r}'].type==d.type
            assert len(forms[f'B{r}'].formula1 or '')<=255
            if d.type=='date': assert style=='yyyy-mm-dd'
            if d.type=='time': assert style=='hh:mm'
            if d.type=='textLength' or d.type=='custom': assert style=='@'
        assert any(d.type=='list' for d in e.data_validations.dataValidation)
print('PASS all 19 complete blank macro-free templates, full-row validation ranges, mirrored form inputs, exact copy formulas, styles and archive integrity')

