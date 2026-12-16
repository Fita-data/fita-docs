---
title: Informe de calidad
description: Lee el informe de fita diagnose, qué significa cada hallazgo y qué hacer con él.
sidebar:
  order: 9
---

`fita diagnose` convierte la última ejecución en un informe sobre la calidad de tus fuentes: cuántos duplicados hay, qué CIF están mal o son inventados y qué cuentas bancarias o teléfonos comparten empresas distintas. Suele ser lo primero que se enseña a quien duda de que los datos necesiten trabajo.

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
fita run customers
fita diagnose customers --out report.html
```

```text
Your 2 sources hold 26 records for 17 distinct customers: 35 % are duplicates.
  critical  D_PLACEHOLDER_TAX_ID  Tax ids that are filler, not real ids (1)
  warning   D_INVALID_TAX_ID  Tax ids a pack found wrong (1)
  warning   D_PENDING_REVIEW  Pairs waiting for review (1)
  info      D_CROSS_SOURCE  Golden records with records in more than one source (8)
  info      D_DUPLICATES  Golden records with more than one record of the same source (1)
  info      D_FORMAT_ISSUES  Values with a warning from normalization (2)
Report in report.html
```

`report.html` es un solo fichero, sin servidor ni internet, que puedes mandar por correo. Enseña cada hallazgo con ejemplos, el solape entre fuentes, el tamaño de los golden records y lo completo y válido que está cada atributo. `--lang es` lo escribe en español; por defecto sigue tu `LANG`.

## Compartirlo

Los valores personales, como correos y teléfonos, aparecen en el informe tal cual, para que los responsables de los datos puedan encontrar los registros. Para mandárselo a otra persona, enmascáralos:

```sh
fita diagnose customers --mask-personal --out report.html
```

`--json report.json` escribe también el diagnóstico en JSON, y `--output json` lo imprime.

## Hallazgos

| Código | Gravedad | Qué significa | Qué hacer |
| --- | --- | --- | --- |
| `D_CONFLICTS` | crítico | Un golden record tiene registros con CIF válidos distintos. | Mira los enlaces con `fita explain` y añade o endurece una regla `never_merge`. Debe ser 0. |
| `D_SHARED_IDENTIFIER` | crítico | Registros con CIF válidos distintos comparten cuenta bancaria, teléfono o correo. | A menudo una gestoría o un grupo de empresas; a veces una señal de fraude o un error al teclear. Compruébalo con los responsables. |
| `D_PLACEHOLDER_TAX_ID` | crítico | CIF como `B00000000`, tecleados para rellenar un campo obligatorio. | Corrígelos en el origen. Mientras tanto, las reglas con `valid(tax_id)` los ignoran. |
| `D_INVALID_TAX_ID` | aviso | CIF con un dígito de control o un formato erróneo. | Normalmente erratas. Corrígelos en el origen. |
| `D_PENDING_REVIEW` | aviso | Pares esperando a una persona. | `fita review`. |
| `D_EMPTY_FIELDS` | aviso | Un atributo que usa una regla está vacío en más de la mitad de los registros de una fuente. | Asigna otra columna, o acepta que la regla casi no se aplicará a esa fuente. |
| `D_DUPLICATES` | info | Golden records con más de un registro de la misma fuente. | Duplicados dentro de un sistema: únelos también allí. |
| `D_CROSS_SOURCE` | info | Golden records con registros en más de una fuente. | Los clientes que comparten tus sistemas. |
| `D_NEVER_MERGE_HITS` | info | Pares que una regla `never_merge` o un rechazo mantuvieron separados. | Revisa algunos: enseñan de qué te protegen tus reglas. |
| `D_FORMAT_ISSUES` | info | Valores con un [aviso](/fita-docs/es/reference/warnings/) de la normalización. | Mira los códigos y corrige en el origen los más frecuentes. |
| `D_FOREIGN` | info | Registros de un país sin pack en el proyecto. | Añade el pack si existe, o acéptalos sin comprobar. |
| `D_STALE` | info | Registros de más de cinco años en golden records que tienen uno más reciente. | Candidatos a archivar en el origen. |

## En CI

`fita diagnose customers --fail-on critical` termina con estado 3 cuando hay un hallazgo crítico, para parar un proceso con datos que no deben seguir adelante. Mira [CI](/fita-docs/es/guides/ci/).
