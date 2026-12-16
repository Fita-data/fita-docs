---
title: CSV y Excel
description: Lee ficheros CSV y hojas de Excel tal como llegan, con codificaciones raras, separadores, ceros perdidos y varias hojas.
sidebar:
  order: 1
---

Las exportaciones casi nunca llegan limpias. Esta página cuenta qué falla con los ficheros y cómo decírselo a fita. Las claves están en la [referencia de fuentes](/fita-docs/es/reference/config/source/).

## Añade un fichero

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
```

`fita sources add` copia el fichero en `data/` y escribe `sources/<name>.yaml` con la asignación que propone. Añade `--no-copy` para leer el fichero donde está, como una carpeta en la que otro sistema exporta cada noche.

## Codificaciones y separadores

fita detecta la codificación (UTF-8, Windows-1252, Latin-1) y el separador (`,`, `;`, tabulador o `|`) de un CSV por sus primeros bytes, y dice qué ha encontrado:

```text
Read crm_export: 11 row(s) in 0 ms (windows-1252, separator ";")
```

Si se equivoca, indícalo en la fuente:

```yaml
connector:
  type: csv
  path: data/crm_export.csv
  encoding: windows-1252
  separator: ";"
  quote: '"'
```

Un fichero con un título o líneas en blanco encima de los nombres de columna necesita `header_row`, contando desde 1.

## Ceros perdidos

Una hoja que guardó los códigos postales como números convirtió `08014` en `8014`. Dile al dominio cuántas cifras tiene el código:

```yaml
attributes:
  - { name: postcode, type: code, pad: 5 }
```

`pad` añade ceros a la izquierda a los valores que solo tienen cifras. Los teléfonos y los CIF no lo necesitan: sus packs ya saben su longitud.

## Comprueba antes de ejecutar

```sh run
fita sources test crm_export --rows 5
```

`fita sources test` lee las primeras filas y enseña cada valor como está en el fichero y como lo usará fita, con los avisos de los packs. No escribe nada. Los valores personales salen enmascarados salvo que añadas `--show-personal`.

## Varias hojas

fita lee la primera hoja con datos salvo que nombres una. Nómbrala por su nombre o por su posición, desde 1:

```yaml
connector:
  type: xlsx
  path: data/clientes.xlsx
  sheet: Clientes
  header_row: 3
  range: A3:K2000
```

`range` lee solo esas celdas, para una hoja con totales o notas alrededor de la tabla. Para leer dos hojas de un mismo libro, añade dos fuentes con `--sheet`, cada una con su nombre:

```sh
fita sources add ../libro.xlsx --sheet Clientes --name erp_clientes
fita sources add ../libro.xlsx --sheet Proveedores --name erp_proveedores --domain suppliers
```

`type: xlsx` también lee ficheros `.xlsm`, `.xls` y `.ods`.

## La clave de cada registro

Cada fuente necesita una columna con un valor distinto en cada fila, como un código de cliente. `fita init` y `fita sources add` proponen una; cámbiala con `--key` o con la línea `key:`. Sin esa columna, `key: _row` numera las filas desde 1, pero entonces el id de un registro cambia si se añade una fila por encima, y las decisiones y los ids pueden acabar apuntando a otros registros. `fita validate` avisa de ello.

## Columnas que se juntan

Cuando un atributo está repartido en varias columnas, júntalas:

```yaml
mapping:
  address: { concat: [tipo_via, calle, numero], separator: " " }
```

Las columnas vacías se saltan, así que no quedan espacios dobles.
