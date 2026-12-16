---
title: Guía rápida
description: Ejecuta fita sobre el proyecto de ejemplo y ve golden records, explicaciones y un informe de calidad en cinco minutos.
sidebar:
  order: 2
---

El demo es un proyecto pequeño que viene dentro de fita: clientes inventados de una empresa española, en un sistema de facturación y en un CRM. Vas a construir un [golden record](/fita-docs/es/concepts/golden-record/) por cliente, preguntar por qué tiene cada valor y exportar el resultado.

## Crea el demo

```sh run
fita init demo --demo
cd demo
```

```text
Created demo project in demo
Next: fita validate --project demo
```

La carpeta tiene todo lo que tiene un proyecto. Cada fichero es YAML que puedes leer y guardar en git:

```text
demo/
  fita.yaml               el proyecto: su nombre y sus packs de país
  domains/customers.yaml  qué es un cliente: sus atributos y sus tipos
  sources/billing.yaml    dónde están los registros de facturación y qué columna es cada atributo
  sources/crm.yaml        lo mismo para el CRM
  rules/customers.yaml    cuándo dos registros son el mismo cliente y qué valor gana
  data/                   los dos ficheros CSV
  packs/es/               el pack de España: CIF, teléfonos, razones sociales
```

## Comprueba el proyecto

```sh run
fita validate
```

```text
Project demo is valid: 1 domain(s), 2 source(s), every source opens
```

## Ejecútalo

```sh run
fita run customers
```

```text
Ran customers: 2 source(s), 55 record(s), 2 rule(s)
Read billing: 30 row(s) in 2 ms (UTF-8, separator ";")
Read crm: 25 row(s) in 0 ms (UTF-8, separator ",")
Found 15 link(s) and built 40 golden record(s), 15 of them from more than one record
Golden record ids: 40 new
Rule "same_email" made 3 link(s)
Rule "same_tax_id" made 12 link(s)
Pack es checked: phone 55, tax_id 52
Saved in ./.fita after 39 ms
```

fita ha leído 55 registros, ha normalizado sus CIF, teléfonos y nombres, ha comparado los que podían ser el mismo cliente y ha unido 15 pares. 55 registros son 40 clientes. El resultado está en `.fita/`; no se ha escrito nada en las fuentes.

## Pregunta por qué

```sh run
fita explain customers cus_00001
```

```text
Golden record cus_00001
Values:
  city        Murcia  from crm/CRM-003 (source(crm, billing))
  email       administracion@pradoluz17.example  from crm/CRM-003 (source(crm, billing))
  legal_name  VIVEROS PRADOLUZ SA  from billing/1000 (source(billing))
  phone       +34670000017  from billing/1000 (most_recent)
  postcode    30001  from billing/1000 (first_non_empty)
  tax_id      A00007294  from billing/1000 (source(billing, crm))
Members:
  billing/1000  city=Murcia, legal_name=VIVEROS PRADOLUZ SA, phone=+34670000017, postcode=30001, tax_id=A00007294
  crm/CRM-003  city=Murcia, email=administracion@pradoluz17.example, legal_name=VIVEROS PRADOLUZ SA, phone=+34670000017, tax_id=A00007294
Links:
  billing/1000 - crm/CRM-003  same_tax_id (confidence 1.00)
    equal(tax_id): A00007294 = A00007294 ✓
    valid(tax_id): A00007294 valid, A00007294 valid ✓
```

Cada valor dice de qué registro viene y qué estrategia lo eligió, y cada enlace dice qué regla lo hizo y qué vio cada condición. Hay más en [explicabilidad](/fita-docs/es/concepts/explainability/).

## Exporta y genera el informe

```sh run
fita export customers --format csv --out golden.csv
fita diagnose customers --out report.html
```

```text
Wrote 40 golden record(s) of customers to golden.csv
Your 2 sources hold 55 records for 40 distinct customers: 27 % are duplicates.
  info      D_CROSS_SOURCE  Golden records with records in more than one source (15)
Report in report.html
```

`golden.csv` tiene una fila por cliente con los registros que lo forman:

```text
master_id,tax_id,legal_name,email,phone,postcode,city,members,links
cus_00001,A00007294,VIVEROS PRADOLUZ SA,administracion@pradoluz17.example,+34670000017,30001,Murcia,billing/1000 | crm/CRM-003,billing/1000 + crm/CRM-003 by same_tax_id
cus_00002,A00001370,PANADERIA PENALISA SA,administracion@penalisa1.example,+34610000001,08001,Barcelona,billing/1001,
```

`report.html` es un solo fichero que se abre en cualquier navegador, sin servidor. Ábrelo para ver los duplicados por fuente y la calidad de cada atributo.

## Siguiente paso

- [Usa tus datos](/fita-docs/es/getting-started/your-data/): una hoja de Excel y un CSV, desde cero.
- [Cómo funciona el emparejamiento](/fita-docs/es/concepts/how-matching-works/): qué pasa entre leer y los golden records.
