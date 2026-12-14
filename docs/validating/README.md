# Validazione

La libreria valida il file XML usando lo [Schema Ufficiale dell'Agenzia delle Entrate](https://www.fatturapa.gov.it/it/norme-e-regole/documentazione-fattura-elettronica/formato-fatturapa/).

Per un controllo rapido su un file XML o P7M senza configurare un progetto PHP: [valida una fattura XML o P7M online](https://socialistic.ai/en/skill/fatturaelettronica-a459fd?utm_source=github&utm_medium=readme&utm_campaign=20261208-gov-doc-application-prep&utm_content=hyperlink) (solo validazione XSD; le regole SdI non sono incluse).

## Controllare la validità del documento
``` php
$xml = '/path/to/file.xml';
$eDocument = \Weble\FatturaElettronica\DigitalDocument::parseFrom($xml);

// true / False
$eDocument->isValid();
```

### Controllare eventuali errori
``` php
$xml = '/path/to/file.xml';
$eDocument = \Weble\FatturaElettronica\DigitalDocument::parseFrom($xml);

$errors = $eDocument->validate()->errors();
//  [
//    '/path/to/xml/wrong/field' => [
//         'First Error',
//         'Second Error'
//    ]
// ]
```
