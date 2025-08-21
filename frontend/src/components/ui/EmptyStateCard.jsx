import {Card, CardContent} from "./card";

const EmptyStateCard = ({ icon: Icon, title, description, action }) => (
  <Card className="bg-gradient-card border-border">
    <CardContent className="p-12 text-center">
      <Icon className="h-12 w-12 text-muted-foreground mx-auto" />
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground mb-4">{description}</p>
      {action}
    </CardContent>
  </Card>
);

export default EmptyStateCard;
