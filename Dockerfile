FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/*

COPY shahdaneh_project.zip ./shahdaneh_project.zip

RUN unzip -q ./shahdaneh_project.zip -d /src

WORKDIR /src/shahdaneh_step2/shahdaneh/apps/backend/Shahdaneh.Api

RUN dotnet restore Shahdaneh.Api.csproj

RUN dotnet publish Shahdaneh.Api.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql-client \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

COPY --from=build \
    /src/shahdaneh_step2/shahdaneh/database/migrations \
    /app/migrations

COPY docker-entrypoint.sh /app/docker-entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
