---
title: Cómo funciona el emparejamiento
description: Qué hace fita entre leer tus fuentes y escribir los golden records, paso a paso.
sidebar:
  order: 2
---

Una ejecución pasa siempre por los mismos pasos. Todos son deterministas: las mismas fuentes y el mismo proyecto dan los mismos golden records, con cualquier número de hilos.

```text
 fuentes ──► leer ──► normalizar ──► pares candidatos ──► aplicar reglas ──► agrupar ──► elegir valores ──► golden records
                         │                                      │              │
                   packs de país                         cola de revisión   never_merge
                                                       (tus decisiones ganan)
```

## Leer

fita lee todas las fuentes del dominio: CSV y otros ficheros delimitados, hojas de Excel y OpenDocument, tablas y consultas de PostgreSQL. Cada fila es un registro de origen con un id como `crm/CRM-101`. Las fuentes solo se leen; fita nunca escribe en ellas.

## Normalización

Cada valor se limpia según el tipo de su atributo, con los packs de país del proyecto:

| Tipo | Qué hace la normalización | Ejemplo |
| --- | --- | --- |
| `tax_id` | quita espacios, guiones y el prefijo de país; comprueba el dígito de control; marca los de relleno | `ES B-34011270` → `B34011270`, válido |
| `company_name` | mayúsculas, sin acentos ni puntuación; separa la forma jurídica | `Ferretería Almenara, S.L.` → `FERRETERIA ALMENARA SL`, con `legal_name.core` = `FERRETERIA ALMENARA` |
| `phone` | formato internacional; comprueba el plan de numeración | `910 000 101` → `+34910000101` |
| `email` | minúsculas, sin espacios | `Pedidos@Brezal.example` → `pedidos@brezal.example` |
| `code` | sin espacios; opcionalmente con ceros a la izquierda | `8014` → `08014` con `pad: 5` |

Un valor que no pasa una comprobación guarda su forma normalizada y recibe un [aviso](/fita-docs/es/reference/warnings/), como `W_INVALID_CHECK_DIGIT` o `W_PLACEHOLDER`. Las reglas pueden pedir valores válidos con `valid(tax_id)`, para que un CIF mal tecleado o inventado nunca una dos empresas.

Algunos tipos añaden partes derivadas que las reglas pueden usar, como `legal_name.core` (el nombre sin la forma jurídica), `address.postcode` o `email.domain`. Mira [packs de país](/fita-docs/es/concepts/country-packs/).

## Pares candidatos

Comparar cada registro con todos los demás es demasiado lento a partir de unos miles de registros. Cada regla tiene al menos una condición clave, `equal`, `prefix` o `suffix`, y la regla solo compara los registros que comparten esa clave. `equal(tax_id)` compara registros con el mismo CIF; `prefix(legal_name.core, 4)` compara registros cuyos nombres empiezan igual.

Una clave que comparten demasiados registros, como un CIF de relleno, forma un grupo mayor que `max_block_size` (5000 por defecto). Ese grupo se salta y se avisa con `W_BLOCK_TOO_LARGE`, para que un valor malo no haga que una ejecución tarde horas.

## Reglas

Cada par candidato se compara con las [reglas](/fita-docs/es/guides/writing-rules/) del dominio. Una regla se cumple cuando se cumplen todas sus condiciones, y entonces hace lo que dice su `action`:

- `merge` (por defecto): los dos registros son la misma entidad. El enlace guarda el nombre de la regla y su `confidence`.
- `review`: puede que sean la misma; decide una persona. El par va a la cola de revisión.
- `never_merge`: nunca son la misma, digan lo que digan otras reglas. `on_conflict` dice si un desacuerdo con una regla de fusión va a revisión o los mantiene separados.

## Agrupar con restricciones

Los enlaces unen registros en grupos: si A está enlazado con B y B con C, los tres son un golden record. Esa cadena es la forma habitual de que el emparejamiento salga mal, así que fita construye los grupos teniendo en cuenta las restricciones `never_merge`: dos registros que una regla `never_merge` o una revisión rechazada mantienen separados nunca están en el mismo grupo, tampoco a través de una cadena de enlaces. Los enlaces más fuertes van primero.

Las revisiones aceptadas son enlaces que siempre se cumplen; las rechazadas, restricciones. Las dos están en `decisions/<domain>.yaml` y ganan a las reglas.

## Elegir valores

En cada grupo, fita elige el valor de cada atributo con las estrategias de [supervivencia](/fita-docs/es/guides/survivorship/) del dominio, y guarda de qué registro sale cada valor.

## Ids

Cada grupo recibe un id de golden record. Un grupo con los mismos registros que antes conserva su id, así que los ids no cambian entre ejecuciones. Mira [ids estables](/fita-docs/es/concepts/stable-ids/).

## El resultado

Todo se guarda en `.fita/<domain>/`, dentro de la carpeta del proyecto. `fita explain`, `fita review`, `fita diagnose`, `fita export` y `fita mcp` lo leen; ninguno vuelve a ejecutar las reglas.
