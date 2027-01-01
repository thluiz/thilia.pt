// CloudFront Function (viewer-request, cloudfront-js-2.0) da distribuição de thilia.pt.
// Pastas -> index.html: o S3 privado não resolve /en/ nem /en sozinho.
function handler(event) {
    var request = event.request;
    var uri = request.uri;
    if (uri.endsWith('/')) {
        request.uri = uri + 'index.html';
    } else if (!uri.split('/').pop().includes('.')) {
        request.uri = uri + '/index.html';
    }
    return request;
}
