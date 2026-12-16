---
title: Usa tus datos
description: Empieza un proyecto desde una hoja de Excel, añade un CSV, comprueba qué ha entendido fita y revisa los pares de los que no está seguro.
sidebar:
  order: 3
---

Esta página empieza un proyecto con dos exportaciones de los mismos clientes, tal como suelen llegar: una hoja de Excel de un ERP y un CSV de un CRM. Descárgalas para seguir los pasos, o usa tus ficheros: [clientes.xlsx](/fita-docs/examples/clientes.xlsx) y [crm_export.csv](/fita-docs/examples/crm_export.csv). Todos sus datos son inventados.

## Empieza por la hoja

```sh run
fita init customers --pack es --from clientes.xlsx
```

```text
Source clientes (data/clientes.xlsx), 15 row(s) read:
  Razon social  -> legal_name (company_name), 70%: column name
  CIF           -> tax_id (tax_id), 99%: column name and 93% of values
  Direccion     -> address (address), 70%: column name
  C.P.          -> postcode (code), 100%: column name and 100% of values
  Poblacion     -> city (text), 70%: column name
  Telefono      -> phone (phone), 100%: column name and 100% of values
  Email         -> email (email), 100%: column name and 100% of values
  Not mapped: Codigo (an id of the row), Alta (dates of unknown meaning)
  Key: Codigo
Created project in customers:
  domains/customers.yaml
  sources/clientes.yaml, from data/clientes.xlsx
  rules/customers.yaml with 5 starter rule(s)
```

`--pack es` dice que los datos son españoles, así que fita comprueba los CIF y los teléfonos con el pack de España. `--from` lee la hoja y propone qué es cada columna, por su nombre y por sus valores: el 93 % de la columna `CIF` son identificadores fiscales españoles válidos, así que es un `tax_id`. La columna `Codigo` tiene un valor distinto en cada fila, así que pasa a ser la clave de cada registro.

En un terminal, fita enseña la propuesta y pregunta antes de escribirla. En un script, como aquí, la acepta.

## Corrige la propuesta

La propuesta queda en dos ficheros que puedes editar. `domains/customers.yaml` dice qué tiene un cliente:

```yaml
name: customers
prefix: cus
attributes:
  - { name: legal_name, type: company_name }
  - { name: tax_id, type: tax_id }
  - { name: address, type: address }
  - { name: postcode, type: code }
  - { name: city, type: text }
  - { name: phone, type: phone, personal: true }
  - { name: email, type: email, personal: true }
```

`sources/clientes.yaml` dice de dónde sale cada atributo:

```yaml
name: clientes
domain: customers
connector:
  type: xlsx
  path: data/clientes.xlsx
key: Codigo
mapping:
  legal_name: "Razon social"
  tax_id: CIF
  address: Direccion
  postcode: C.P.
  city: Poblacion
  phone: Telefono
  email: Email
```

Cambia un tipo, renombra un atributo o asigna otra columna, y ejecuta `fita validate` para comprobar los ficheros. Un cambio que estos ficheros suelen necesitar: la hoja guardó los códigos postales como números, así que `08014` llegó como `8014`. Escribe `pad: 5` en el atributo `postcode` para devolverle el cero, como explica [Ceros perdidos](/fita-docs/es/guides/csv-and-excel/#ceros-perdidos). La [referencia de configuración](/fita-docs/es/reference/config/domain/) tiene todas las claves.

## Añade el CSV

```sh run
cd customers
fita sources add ../crm_export.csv
```

```text
Source crm_export (data/crm_export.csv), 11 row(s) read:
  nombre     -> legal_name (company_name), 70%: column name
  nif        -> tax_id (tax_id), 98%: column name and 88% of values
  direccion  -> address (address), 70%: column name
  cp         -> postcode (code), 100%: column name and 100% of values
  ciudad     -> city (text), 70%: column name
  telefono   -> phone (phone), 100%: column name and 100% of values
  correo     -> email (email), 100%: column name and 100% of values
  Not mapped: id (an id of the row)
  Key: id
Added source crm_export to customers:
  sources/crm_export.yaml
  data/crm_export.csv
```

El fichero está en Latin-1 y separado por punto y coma, como lo guarda Excel en español. fita ha detectado las dos cosas y ha asignado sus columnas a los atributos que ya tiene el proyecto.

## Mira qué hace la normalización

Antes de ejecutar, mira unas filas tal como las verá fita:

```sh run
fita sources test crm_export --rows 3
```

```text
tax_id <- nif: 3 value(s), 2 valid
    "" -> "(empty)"
    "A20177333" -> "A20177333"
    "ESB46100525" -> "B46100525"
```

La salida sigue con cada atributo. Los valores personales, como teléfonos y correos, salen enmascarados salvo que añadas `--show-personal`. Las direcciones conservan el valor tal como está escrito: fita las separa en partes, como `C/ Mayor 12` en tipo de vía `CALLE`, calle `MAYOR` y número `12`, y las reglas comparan esas partes. Las exportaciones a Excel, Parquet y dbt tienen una columna por parte, y las de CSV y JSON con `--include derived`.

## Ejecuta y revisa

```sh run
fita run customers
fita review list customers
```

```text
Found 9 link(s) and built 17 golden record(s), 8 of them from more than one record
...
1 pair(s) of customers waiting for review, highest confidence first:

027a4902051c  clientes/C0015 + crm_export/CRM-111
  rule "similar_name_same_postcode" (confidence 0.8) sent them to review
    attribute   clientes/C0015           crm_export/CRM-111
  * legal_name  AUTOESCUELA SEMAFORO SL  AUTOESCUELA SEMAFORO
  * address     Calle Ancha 9            Av. de Andalucía 40
    postcode    11001                    11001
  * city        Cadiz                    Cádiz
  * phone       +34956000114             +34956000211
  * email       info@semaforo.example    secretaria@semaforo-centro.example
```

26 registros son 17 clientes. Queda un par para ti: la misma autoescuela en el mismo código postal, sin CIF para saber si es una que se ha mudado o dos sedes. Abre `fita review customers` en un terminal para decidir par a par, o usa los comandos:

```sh run
fita review accept customers 027a4902051c
fita run customers
```

La decisión se guarda en `decisions/customers.yaml` y gana a las reglas en cada ejecución. [Revisar](/fita-docs/es/guides/reviewing/) explica la pantalla y cómo compartir decisiones en git.

## Siguiente paso

- [CSV y Excel](/fita-docs/es/guides/csv-and-excel/): codificaciones, separadores, ceros perdidos y hojas.
- [Escribir reglas](/fita-docs/es/guides/writing-rules/): las cinco reglas iniciales y cómo cambiarlas.
