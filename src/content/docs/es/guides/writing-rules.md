---
title: Escribir reglas
description: Decide cuándo dos registros son la misma entidad, cuándo debe mirarlos una persona y cuándo nunca lo son, y mide el resultado.
sidebar:
  order: 3
---

Las reglas están en `rules/<domain>.yaml`. Cada una es una lista de condiciones y lo que hay que hacer cuando se cumplen todas. `fita init --from` escribe cinco reglas iniciales que sirven para la mayoría de datos de clientes y proveedores; esta página las explica y cuenta cómo cambiarlas.

## Las reglas iniciales

```yaml
domain: customers
version: 1
rules:
  # Two records with the same valid tax id are the same company.
  - name: same_tax_id
    when: [equal(tax_id), valid(tax_id)]
    confidence: 1.0
  # Two valid and different tax ids are never the same company.
  - name: different_tax_id
    when: [different(tax_id), valid(tax_id)]
    action: never_merge
    on_conflict: keep_apart
  # Same email and similar name, sharing words: an agency's email is
  # shared by its clients, whose names only start alike.
  - name: same_email_and_name
    when: [equal(email), similarity(legal_name.core) >= 0.85, token_set(legal_name.core) >= 0.6]
    confidence: 0.9
  # Same phone and similar name, sharing words.
  - name: same_phone_and_name
    when: [equal(phone), valid(phone), similarity(legal_name.core) >= 0.85, token_set(legal_name.core) >= 0.6]
    confidence: 0.85
  # Very similar name in the same postcode: a person should look.
  - name: similar_name_same_postcode
    when: [equal(postcode), prefix(legal_name.core, 4), similarity(legal_name.core) >= 0.9]
    confidence: 0.8
    action: review
```

Léelas como frases. Una regla se cumple cuando se cumplen todas las condiciones de `when` para los dos registros. Las reglas usan solo los atributos que tiene tu dominio: un dominio sin `email` no recibe la regla del correo.

## Condiciones

La referencia de [funciones de reglas](/fita-docs/es/reference/rule-functions/) tiene las doce. Las que más usarás:

| Condición | Se cumple cuando | Úsala para |
| --- | --- | --- |
| `equal(tax_id)` | los dos tienen el mismo valor | identificadores, correos, teléfonos, códigos postales |
| `valid(tax_id)` | un pack comprobó los dos valores sin avisos | no fiarte nunca de un identificador mal tecleado o inventado |
| `similarity(legal_name.core) >= 0.9` | los nombres se parecen, de 0 a 1 | nombres y direcciones |
| `token_set(legal_name.core) >= 0.6` | casi todas las palabras del nombre más corto están en el otro | nombres que añaden o quitan palabras |
| `prefix(legal_name.core, 4)` | los dos empiezan por los mismos 4 caracteres | una clave barata para nombres |
| `different(tax_id)` | los dos tienen valor y son distintos | reglas `never_merge` |

Compara los nombres con `legal_name.core`, el nombre sin la forma jurídica, para que `TALLERES BREZAL SL` y `Talleres Brezal, Sociedad Limitada` sean el mismo nombre.

Toda regla que puede unir o mandar a revisión necesita una clave: una condición `equal`, `prefix` o `suffix`. Solo se comparan los registros que comparten la clave, y así las ejecuciones son rápidas. Una regla sin clave se salta, y `fita validate` avisa de ello.

## Acciones

- `merge`, por defecto: los registros son el mismo. `confidence` (de 0 a 1) se guarda en el enlace y decide qué enlaces van primero al formar los grupos.
- `review`: decide una persona. Úsala para indicios que hacen pensar pero no bastan, como un nombre parecido en el mismo código postal.
- `never_merge`: los registros nunca son el mismo, tampoco a través de otros registros. Con `on_conflict: keep_apart` decide sola; con `on_conflict: review`, si una regla de fusión no está de acuerdo, el par va a una persona.

Añade siempre `valid(x)` a una regla `never_merge` sobre un identificador. Sin ella, una errata en un CIF mantendría separados para siempre dos registros de la misma empresa. Con ella, `fita run` dice cuántos registros dejó sin proteger la regla porque su valor no era válido, para que los corrijas en el origen.

## Umbrales

Empieza estricto y afloja con pruebas. Un umbral demasiado bajo une empresas distintas, y eso es peor que dejar duplicados: un duplicado cuesta una segunda mirada; una fusión errónea manda las facturas de una empresa a otra.

Para ver dónde cae un umbral, pregunta por un par que conozcas:

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
fita run customers
fita explain customers --left clientes/C0001 --right crm_export/CRM-109
```

```text
  similar_name_same_postcode (review): they share no key, so the rule does not compare them
    equal(postcode): 28013 ≠ 28045 ✗
    prefix(legal_name.core, 4): TALLERES BREZAL ≠ TALLERES BREZO ✓
    similarity(legal_name.core) >= 0.9: 0.96 (TALLERES BREZAL | TALLERES BREZO) ✓
```

`Talleres Brezal` y `Talleres Brezo` se parecen un 96 % y no son la misma empresa: un nombre nunca basta. Por eso las reglas de nombre piden también el mismo correo, teléfono o código postal.

## Mide

Después de cambiar una regla, vuelve a ejecutar y compara:

- `fita run` dice cuántos enlaces hizo cada regla y cuántos golden records salieron.
- `fita diagnose` enseña los pares pendientes de revisión, los golden records con dos CIF válidos (`D_CONFLICTS`, que debe ser 0) y los identificadores que comparten empresas distintas. Mira el [informe de calidad](/fita-docs/es/guides/data-quality-report/).
- `fita review list` enseña lo que dejas a las personas. Si es largo, tus reglas de revisión son demasiado flojas.

Para medir precisión y exhaustividad necesitas datos en los que se conozca la verdad. [fita-bench](https://github.com/Fita-data/fita-bench) los genera, con las trampas de los datos reales, y puntúa cualquier conjunto de reglas:

```sh
cargo run --release -p fita-bench-run -- run --dataset small --fita "$(command -v fita)"
```

Copia tus reglas en `projects/default/rules.yaml` de fita-bench para puntuarlas. Mira [benchmarks](/fita-docs/es/benchmarks/).

## Varias condiciones del mismo tipo

Una lista de condiciones significa todas. Para decir «una de», escribe dos reglas con la misma acción: cada una hace sus enlaces.
