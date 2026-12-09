
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/*

COPY shahdaneh_step2.zip ./shahdaneh_step2.zip

RUN unzip -q ./shahdaneh_step2.zip -d /src

WORKDIR /src/shahdaneh_step2/shahdaneh/apps/backend/Shahdaneh.Api

RUN dotnet restore Shahdaneh.Api.csproj

RUN dotnet publish Shahdaneh.Api.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "Shahdaneh.Api.dll"]
