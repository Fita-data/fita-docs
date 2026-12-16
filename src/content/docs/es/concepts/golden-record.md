---
title: Golden record
description: Qué es un golden record y cómo lo construye fita a partir de tus registros de origen.
sidebar:
  order: 1
---

Un golden record es la versión única y fiable de una entidad, como un cliente o un proveedor. fita lo construye con los registros de origen que describen esa entidad en tus otros sistemas.

## Registros de origen

Un registro de origen es una fila sobre una entidad en un sistema. El mismo cliente puede estar en tu ERP, en tu CRM y en tu sistema de facturación, cada vez con datos algo distintos.

| Registro | Nombre | CIF | Ciudad |
| --- | --- | --- | --- |
| `erp/C0001` | TALLERES BREZAL S.L. | B34011270 | Madrid |
| `crm/CRM-101` | Talleres Brezal SL | | MADRID |
| `billing/1000` | Talleres Brezal, Sociedad Limitada | B-34011270 | |

Las tres filas describen la misma empresa. Los datos son inventados. Cada registro tiene un id formado por su fuente y su clave en esa fuente, como `crm/CRM-101`, para que siempre puedas encontrarlo donde estaba.

## De registros de origen a golden record

fita lee los registros de origen, los [normaliza](/fita-docs/es/concepts/how-matching-works/#normalización) y encuentra los que describen la misma entidad con tus [reglas](/fita-docs/es/guides/writing-rules/). En cada grupo elige un valor para cada atributo con tus estrategias de [supervivencia](/fita-docs/es/guides/survivorship/) y guarda el resultado como golden record.

| Atributo | Valor | De |
| --- | --- | --- |
| `legal_name` | TALLERES BREZAL SL | `erp/C0001` |
| `tax_id` | B34011270 | `erp/C0001` |
| `city` | Madrid | `erp/C0001` |

El golden record tiene un id, como `cus_00001`, que no cambia de una ejecución a otra: mira [ids estables](/fita-docs/es/concepts/stable-ids/).

## Cada valor tiene un origen

fita guarda de dónde salió cada valor y qué estrategia lo eligió, y por qué cada registro está en su golden record. `fita explain` lo enseña, y las exportaciones pueden incluirlo. Mira [explicabilidad](/fita-docs/es/concepts/explainability/).

## Tus decisiones ganan

Cuando las reglas no están seguras, dejan el par a una persona. Tus decisiones se guardan en `decisions/<domain>.yaml`, un fichero que puedes revisar en git, y ganan a las reglas en cada ejecución. Mira [revisar](/fita-docs/es/guides/reviewing/).
