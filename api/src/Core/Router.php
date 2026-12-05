<?php

declare(strict_types=1);

namespace Spiele\Core;

/**
 * Minimaler Router: "GET rooms/{code}" → [Controller::class, 'methode'].
 * Pfad-Parameter landen in $request->params.
 */
final class Router
{
    /** @var array<int, array{method: string, regex: string, handler: array{class-string, string}}> */
    private array $routes = [];

    /** @param array{class-string, string} $handler */
    public function add(string $method, string $pattern, array $handler): self
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[A-Za-z0-9_-]+)', trim($pattern, '/')) . '$#';
        $this->routes[] = ['method' => strtoupper($method), 'regex' => $regex, 'handler' => $handler];
        return $this;
    }

    /** @return array{0: array{class-string, string}, 1: Request} */
    public function match(Request $request): array
    {
        $pathKnown = false;
        foreach ($this->routes as $route) {
            if (preg_match($route['regex'], $request->path, $m) !== 1) {
                continue;
            }
            $pathKnown = true;
            if ($route['method'] === $request->method) {
                $params = array_filter($m, 'is_string', ARRAY_FILTER_USE_KEY);
                return [$route['handler'], $request->withParams($params)];
            }
        }
        throw $pathKnown
            ? new HttpException(405, 'METHOD_NOT_ALLOWED', 'Methode nicht erlaubt.')
            : HttpException::notFound('NOT_FOUND', 'Unbekannter Endpunkt.');
    }
}
